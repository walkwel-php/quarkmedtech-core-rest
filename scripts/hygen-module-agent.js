#!/usr/bin/env node

const { execSync } = require('child_process');

function parseArgs(argv) {
  const args = {};

  for (let i = 0; i < argv.length; i += 1) {
    const part = argv[i];
    if (!part.startsWith('--')) {
      continue;
    }

    const key = part.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith('--')) {
      args[key] = true;
      continue;
    }

    args[key] = next;
    i += 1;
  }

  return args;
}

function unique(values) {
  return [...new Set(values)];
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPascalCase(value) {
  const normalized = String(value || '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim();

  if (!normalized) {
    return '';
  }

  return normalized
    .split(/\s+/)
    .map(
      (segment) =>
        segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase(),
    )
    .join('');
}

function toCamelCase(value) {
  const pascal = toPascalCase(value);
  if (!pascal) {
    return '';
  }

  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function toKebabCase(value) {
  return String(value || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function pluralizeSimple(word) {
  if (!word) {
    return word;
  }

  if (word.endsWith('s')) {
    return `${word}es`;
  }

  if (word.endsWith('y') && !/[aeiou]y$/i.test(word)) {
    return `${word.slice(0, -1)}ies`;
  }

  return `${word}s`;
}

function normalizePrimitiveType(rawType) {
  const value = String(rawType || '')
    .trim()
    .toLowerCase();
  if (value === 'date') {
    return 'Date';
  }

  if (value === 'string' || value === 'number' || value === 'boolean') {
    return value;
  }

  return '';
}

function parsePropertyToken(token) {
  const cleaned = String(token || '')
    .replace(/^[-*]\s*/, '')
    .replace(/[{}]/g, '')
    .trim();

  if (!cleaned) {
    return null;
  }

  const match = cleaned.match(
    /^([a-zA-Z_][a-zA-Z0-9_]*)(\?)?\s*:\s*(enum\([^)]+\)|string|number|boolean|Date)(\[\])?(\?)?$/i,
  );
  if (!match) {
    return null;
  }

  let rawType = String(match[3] || '').trim();
  const isArray = Boolean(match[4]);

  let isEnum = false;
  let enumValues = [];
  const enumMatch = rawType.match(/^enum\(([^)]+)\)$/i);
  if (enumMatch) {
    isEnum = true;
    enumValues = enumMatch[1]
      .split('|')
      .map((v) => v.trim())
      .filter(Boolean);
    rawType = 'string';
  }

  const normalizedType = normalizePrimitiveType(rawType);
  if (!normalizedType) {
    return null;
  }

  return {
    property: match[1],
    type: normalizedType,
    isArray,
    isEnum,
    enumValues,
    optional: Boolean(match[2] || match[5]),
  };
}

function parsePropertiesFromText(text) {
  const normalized = String(text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\\n/g, '\n')
    .replace(/;/g, ',');

  const tokenPattern =
    /([a-zA-Z_][a-zA-Z0-9_]*\??\s*:\s*(?:enum\([^)]*\)|string|number|boolean|Date)(?:\[\])?\??)/gi;
  const tokens = [];
  let tokenMatch = tokenPattern.exec(normalized);
  while (tokenMatch) {
    tokens.push(tokenMatch[1]);
    tokenMatch = tokenPattern.exec(normalized);
  }

  const parsed = [];
  tokens.forEach((token) => {
    const propertySpec = parsePropertyToken(token);
    if (propertySpec) {
      parsed.push(propertySpec);
    }
  });

  return parsed;
}

function mergeUniqueProperties(existingProps, newProps) {
  const merged = [...existingProps];
  const existingNames = new Set(existingProps.map((item) => item.property));

  newProps.forEach((item) => {
    if (!existingNames.has(item.property)) {
      merged.push(item);
      existingNames.add(item.property);
    }
  });

  return merged;
}

function modulePaths(moduleName) {
  const singular = toKebabCase(moduleName);
  const plural = pluralizeSimple(singular);

  return [
    `src/${plural}/${plural}.module.ts`,
    `src/${plural}/${plural}.controller.ts`,
    `src/${plural}/${plural}.service.ts`,
    `src/${plural}/domain/${singular}.ts`,
    `src/${plural}/dto/create-${singular}.dto.ts`,
    `src/${plural}/dto/update-${singular}.dto.ts`,
    `src/${plural}/dto/find-all-${plural}.dto.ts`,
    `src/${plural}/dto/${singular}.dto.ts`,
    `src/${plural}/infrastructure/persistence/${singular}.repository.ts`,
    `src/${plural}/infrastructure/persistence/relational/entities/${singular}.entity.ts`,
    `src/${plural}/infrastructure/persistence/relational/mappers/${singular}.mapper.ts`,
    `src/${plural}/infrastructure/persistence/relational/repositories/${singular}.repository.ts`,
    `src/database/seeds/relational/${singular}/${singular}-seed.module.ts`,
    `src/database/seeds/relational/${singular}/${singular}-seed.service.ts`,
    'src/database/seeds/relational/seed.module.ts',
    'src/database/seeds/relational/run-seed.ts',
  ];
}

function extractModules(prompt) {
  const modules = [];
  const patterns = [
    /\b(?:create|generate|build)\s+(?:a\s+|an\s+)?(?:module|model|resource)?\s*([A-Za-z][A-Za-z0-9_]*)/gi,
    /\b(?:module|model|resource)\s+([A-Za-z][A-Za-z0-9_]*)/gi,
  ];

  for (const pattern of patterns) {
    let match = pattern.exec(prompt);
    while (match) {
      modules.push(toPascalCase(match[1]));
      match = pattern.exec(prompt);
    }
  }

  const relationPattern =
    /\b([A-Za-z][A-Za-z0-9_]*)\s+(?:has many|has one|belongs to|one-to-many|many-to-one|one-to-one|many-to-many|one to many|many to one|one to one|many to many)\s+([A-Za-z][A-Za-z0-9_]*)/gi;
  let relationMatch = relationPattern.exec(prompt);
  while (relationMatch) {
    modules.push(toPascalCase(relationMatch[1]));
    modules.push(toPascalCase(relationMatch[2]));
    relationMatch = relationPattern.exec(prompt);
  }

  return unique(modules.filter(Boolean));
}

function extractProperties(prompt, modules) {
  const byModule = {};
  modules.forEach((module) => {
    byModule[module] = [];
  });

  if (modules.length > 0) {
    const moduleAlternation = modules
      .map((moduleName) => escapeRegExp(moduleName))
      .join('|');
    const scopedPattern = new RegExp(
      `\\b(${moduleAlternation})\\b\\s*:\\s*([\\s\\S]*?)(?=(?:\\b(?:${moduleAlternation})\\b\\s*:)|$)`,
      'gi',
    );

    let scoped = scopedPattern.exec(prompt);
    while (scoped) {
      const moduleCandidate = toPascalCase(scoped[1]);
      if (modules.includes(moduleCandidate)) {
        const parsed = parsePropertiesFromText(scoped[2]);
        byModule[moduleCandidate] = mergeUniqueProperties(
          byModule[moduleCandidate],
          parsed,
        );
      }

      scoped = scopedPattern.exec(prompt);
    }
  }

  const hasScoped = Object.values(byModule).some((props) => props.length > 0);
  if (hasScoped) {
    return byModule;
  }

  const globalProps = parsePropertiesFromText(prompt);

  if (modules[0]) {
    byModule[modules[0]] = globalProps;
  }

  return byModule;
}

function extractRelations(prompt) {
  const patterns = [
    {
      regex: /\b([A-Za-z][A-Za-z0-9_]*)\s+has many\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'oneToMany',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+one-to-many\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'oneToMany',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+one to many\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'oneToMany',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+belongs to\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'manyToOne',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+many-to-one\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'manyToOne',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+many to one\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'manyToOne',
    },
    {
      regex: /\b([A-Za-z][A-Za-z0-9_]*)\s+has one\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'oneToOne',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+one-to-one\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'oneToOne',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+one to one\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'oneToOne',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+many-to-many\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'manyToMany',
    },
    {
      regex:
        /\b([A-Za-z][A-Za-z0-9_]*)\s+many to many\s+([A-Za-z][A-Za-z0-9_]*)/gi,
      type: 'manyToMany',
    },
  ];

  const relations = [];

  patterns.forEach(({ regex, type }) => {
    let match = regex.exec(prompt);
    while (match) {
      relations.push({
        source: toPascalCase(match[1]),
        target: toPascalCase(match[2]),
        type,
      });
      match = regex.exec(prompt);
    }
  });

  return relations;
}

function buildRelationCommand(relation) {
  const source = relation.source;
  const target = relation.target;
  const sourceField = toCamelCase(source);
  const targetField = toCamelCase(target);
  const sourcePluralField = pluralizeSimple(sourceField);
  const targetPluralField = pluralizeSimple(targetField);

  if (relation.type === 'oneToMany') {
    return `npx hygen property add-to-relational --name ${source} --property ${targetPluralField} --kind reference --type ${target} --referenceType oneToMany --propertyInReference ${sourceField} --isAddToDto true --isOptional true --isNullable true`;
  }

  if (relation.type === 'manyToOne') {
    return `npx hygen property add-to-relational --name ${source} --property ${targetField} --kind reference --type ${target} --referenceType manyToOne --propertyInReference ${sourcePluralField} --isAddToDto true --isOptional true --isNullable true`;
  }

  if (relation.type === 'oneToOne') {
    return `npx hygen property add-to-relational --name ${source} --property ${targetField} --kind reference --type ${target} --referenceType oneToOne --propertyInReference ${sourceField} --isAddToDto true --isOptional true --isNullable true`;
  }

  return `npx hygen property add-to-relational --name ${source} --property ${targetPluralField} --kind reference --type ${target} --referenceType manyToMany --propertyInReference ${sourcePluralField} --isAddToDto true --isOptional true --isNullable true`;
}

function buildPlan(prompt) {
  const normalizedPrompt = String(prompt || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\\n/g, '\n')
    .trim();

  const modules = extractModules(normalizedPrompt);
  if (modules.length === 0) {
    throw new Error(
      'No modules were detected. Include phrases like "create Department".',
    );
  }

  const propertiesByModule = extractProperties(normalizedPrompt, modules);
  const relations = extractRelations(normalizedPrompt);

  const commands = [];

  modules.forEach((moduleName) => {
    commands.push(
      `npm run generate:resource:relational -- --name ${moduleName}`,
    );
  });

  modules.forEach((moduleName) => {
    const properties = propertiesByModule[moduleName] || [];
    properties.forEach((propertySpec) => {
      const optional = propertySpec.optional ? 'true' : 'false';
      const nullable = propertySpec.optional ? 'true' : 'false';
      const isArray = propertySpec.isArray ? 'true' : 'false';
      const isEnum = propertySpec.isEnum ? 'true' : 'false';
      const enumValues = (propertySpec.enumValues || [])
        .map((v) => String(v).trim())
        .filter(Boolean)
        .join(',');

      const commandParts = [
        'npx hygen property add-to-relational',
        `--name ${moduleName}`,
        `--property ${propertySpec.property}`,
        '--kind primitive',
        `--type ${propertySpec.type}`,
        `--isEnum ${isEnum}`,
        `--isArray ${isArray}`,
        `--arrayItemType ${propertySpec.type}`,
        '--isAddToFilters true',
        '--isAddToDto true',
        `--isOptional ${optional}`,
        `--isNullable ${nullable}`,
      ];

      if (propertySpec.isEnum && enumValues) {
        commandParts.push(`--enumValues ${enumValues}`);
      }

      commands.push(commandParts.join(' '));
    });
  });

  relations.forEach((relation) => {
    commands.push(buildRelationCommand(relation));
  });

  // Run lint once at the end instead of after every property addition
  commands.push('npm run lint -- --fix');

  const targetFiles = unique(
    modules.flatMap((moduleName) => modulePaths(moduleName)),
  );

  return {
    prompt,
    normalizedPrompt,
    modules,
    propertiesByModule,
    relations,
    commands,
    targetFiles,
    notes: [
      'Relations are mapped to TypeORM concepts via add:property:to-relational.',
      'For one-to-many, reverse many-to-one is generated automatically by the Hygen property script.',
      'Review relation names/property names after generation if the prompt was ambiguous.',
    ],
  };
}

function runCommands(commands) {
  commands.forEach((command) => {
    // Skip post-generate lint hook to avoid lint failures aborting the run
    const execCommand = command.startsWith(
      'npm run generate:resource:relational',
    )
      ? command.replace(
          'npm run generate:resource:relational',
          'npm run --ignore-scripts generate:resource:relational',
        )
      : command;
    console.log(`\\n> ${execCommand}`);
    try {
      execSync(execCommand, {
        stdio: 'inherit',
        env: { ...process.env, HYGEN_OVERWRITE: '1' },
      });
    } catch (err) {
      // Only fail hard for generate/property commands; allow lint to report-only
      if (!execCommand.includes('npm run lint')) {
        throw err;
      }
      console.warn(
        'Lint reported issues — review after all modules are created.',
      );
    }
  });
}

function printUsage() {
  console.log(
    'Usage: node scripts/hygen-module-agent.js --prompt "..." [--execute] [--json]',
  );
  console.log(
    'Example: node scripts/hygen-module-agent.js --prompt "Create Department. Department: title:string, description:string?. Department has many User" --execute',
  );
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const prompt = typeof args.prompt === 'string' ? args.prompt.trim() : '';

  if (!prompt) {
    printUsage();
    process.exit(1);
  }

  const plan = buildPlan(prompt);

  if (args.json) {
    console.log(JSON.stringify(plan, null, 2));
  } else {
    console.log('Hygen module agent plan:');
    console.log(JSON.stringify(plan, null, 2));
  }

  if (args.execute) {
    runCommands(plan.commands);
  }
}

try {
  main();
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
