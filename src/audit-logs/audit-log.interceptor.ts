import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { AuditLogsService } from './audit-logs.service';
import { AuditMetadata } from './audit-log.decorator';

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditLogInterceptor.name);
  constructor(
    private readonly auditLogsService: AuditLogsService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Check if the route or controller has the skipAuditLog metadata
    const skipAuditLog = this.reflector.get<boolean>(
      'skipAuditLog',
      context.getHandler(),
    );

    if (skipAuditLog) {
      // Skip the interceptor if the metadata is set
      return next.handle();
    }

    // Get audit metadata from the handler or controller
    const auditMetadata = this.reflector.getAllAndOverride<AuditMetadata>(
      'auditMetadata',
      [context.getHandler(), context.getClass()],
    );

    // If no audit metadata is defined, skip auditing
    if (!auditMetadata) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const { method, url, body, params } = request;
    const user = request.user || { id: 'Anonymous', email: 'Unknown' };

    // Get system IP (server IP)
    const systemIp = this.getSystemIP();

    const startTime = Date.now();

    return next.handle().pipe(
      tap(async (responseData) => {
        try {
          const duration = Date.now() - startTime;

          // Extract change tracking information if available
          const auditContext = responseData?._auditContext || {};
          const {
            changedFields = [],
            oldValues = {},
            newValues = {},
            impact: dynamicImpact, // Get dynamic impact from context
            hadValidationIssue = false,
            validationMessage = '',
          } = auditContext;

          // Use dynamic impact if provided, otherwise fall back to decorator impact
          const finalImpact = dynamicImpact || auditMetadata.impact || 'low';

          // Generate description using template and response data
          let description = this.generateDescription(
            auditMetadata.descriptionTemplate,
            responseData,
            request,
            auditContext,
          );

          // Append validation info to description if there was a validation issue
          if (hadValidationIssue && validationMessage) {
            description += ` (Validation issue: ${validationMessage})`;
          }

          // Ensure description is not undefined
          if (!description || description.trim() === '') {
            description = `${method} operation on ${auditMetadata.entityName}`;
          }

          // Resolve dynamic entity name if it's a placeholder
          const resolvedEntityName = this.resolveEntityName(
            auditMetadata,
            responseData,
            request,
          );

          // Remove audit context from response before logging (clean up)
          if (responseData && responseData._auditContext) {
            delete responseData._auditContext;
          }

          const auditData = {
            userId: user.id,
            ipAddress: systemIp,
            method,
            url,
            body,
            params,
            statusCode: response.statusCode,
            duration: `${duration}ms`,
            timestamp: new Date().toISOString(),
            auditMetadata: {
              ...auditMetadata,
              entityName: resolvedEntityName,
              impact: finalImpact, // Use the resolved impact
            },
            description,
            responseData,
            oldValues: Object.keys(oldValues).length > 0 ? oldValues : null,
            newValues: Object.keys(newValues).length > 0 ? newValues : null,
            changedFields: changedFields.length > 0 ? changedFields : null,
          };

          await this.auditLogsService.createAuditLog(auditData);
        } catch (error) {
          this.logger.error('Error in audit logging:', error);
        }
      }),
      catchError((error) => {
        void (async () => {
          try {
            const duration = Date.now() - startTime;

            // Check if error has audit context with impact
            const errorAuditContext = error._auditContext || {};
            const errorImpact = errorAuditContext.impact || 'high'; // Errors default to high

            // Generate a default description for error cases
            let errorDescription = `Failed ${method} operation on ${auditMetadata.entityName}`;

            // Add validation message if available
            if (errorAuditContext.validationMessage) {
              errorDescription += ` - ${errorAuditContext.validationMessage}`;
            }

            const errorAuditData = {
              userId: user.id,
              ipAddress: systemIp,
              method,
              url,
              body,
              params,
              statusCode: error.status || 500,
              errorMessage: error.message || 'Internal Server Error',
              errorDetails: error.response || null,
              duration: `${duration}ms`,
              timestamp: new Date().toISOString(),
              auditMetadata: {
                ...auditMetadata,
                impact: errorImpact, // Use dynamic impact for errors
              },
              description: errorDescription,
              isError: true,
            };

            await this.auditLogsService.createAuditLog(errorAuditData);
          } catch (auditError) {
            this.logger.error('Error in error audit logging:', auditError);
          }
        })();

        return throwError(() => error);
      }),
    );
  }

  private extractValueFromPath(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : null;
    }, obj);
  }

  private generateDescription(
    template: string,
    responseData: any,
    request: any,
    auditContext: any = {},
  ): string {
    let description = template;

    // Replace common placeholders
    const placeholders = {
      '{method}': request.method,
      '{entityName}':
        responseData?.data?.name ||
        responseData?.name ||
        responseData?.title ||
        'item',
      '{entityId}':
        responseData?.data?.id ||
        responseData?.id ||
        request.params?.id ||
        'unknown',
      '{userId}': request.user?.id || 'anonymous',
      '{userEmail}': request.user?.email || 'unknown',
      '{changeCount}': auditContext.changeCount || 0,
    };

    Object.entries(placeholders).forEach(([placeholder, value]) => {
      description = description.replace(
        new RegExp(placeholder, 'g'),
        String(value),
      );
    });

    return description;
  }

  private resolveEntityName(
    auditMetadata: AuditMetadata,
    responseData: any,
    request: any,
  ): string {
    const rawEntityName = auditMetadata.entityName;
    // If entityName is a placeholder like "{entityName}", resolve it dynamically
    if (rawEntityName.startsWith('{') && rawEntityName.endsWith('}')) {
      // Try to extract from specified path first
      if (auditMetadata.entityNamePath && responseData) {
        const extractedName = this.extractValueFromPath(
          responseData,
          auditMetadata.entityNamePath,
        );
        if (extractedName) {
          return String(extractedName);
        }
      }

      // Fallback to common paths
      const entityName =
        responseData?.data?.name ||
        responseData?.name ||
        responseData?.data?.title ||
        responseData?.title ||
        request.body?.name ||
        request.body?.title ||
        rawEntityName.replace(/[{}]/g, ''); // Remove braces as fallback

      return String(entityName);
    }

    // Return static entity name as-is
    return rawEntityName;
  }

  private getSystemIP(): string {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const os = require('os');
      const networkInterfaces = os.networkInterfaces();

      // Try to find the first non-internal IPv4 address
      for (const interfaceName of Object.keys(networkInterfaces)) {
        const addresses = networkInterfaces[interfaceName];
        if (addresses) {
          for (const address of addresses) {
            if (address.family === 'IPv4' && !address.internal) {
              return address.address;
            }
          }
        }
      }

      // Fallback to localhost if no external IP found
      return '127.0.0.1';
    } catch {
      // Fallback to localhost in case of any error
      return '127.0.0.1';
    }
  }
}
