---
inject: true
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/dto/find-all-<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.dto.ts
after: 'declare orderBy\?: <%= h.inflection.transform(name, [''pluralize'']) %>SortField;'
skip_if: '\n\s*<%= property %>\?:'
---
<% if (kind === 'primitive' && isAddToFilters) { -%>
  <% const enumList = (enumValues || '').split(',').map((v) => v.trim()).filter(Boolean); -%>
  @ApiPropertyOptional({
    <% if (isEnum && enumList.length > 0) { -%>
    enum: [<%- enumList.map((v) => `'${v}'`).join(', ') %>],
    <% } -%>
    <% if (isArray) { -%>
    isArray: true,
    <% } -%>
    required: false,
  })
  @IsOptional()
  <% if (type === 'number') { -%>
    <% if (isArray) { -%>
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value
          .split(',')
          .map((v) => Number(v.trim()))
          .filter((v) => !Number.isNaN(v))
      : Array.isArray(value)
        ? value.map((v) => Number(v)).filter((v) => !Number.isNaN(v))
        : value,
  )
    <% } else { -%>
  @Type(() => Number)
    <% } -%>
  <% } else if (type === 'Date') { -%>
    <% if (isArray) { -%>
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value
          .split(',')
          .map((v) => new Date(v.trim()))
          .filter((v) => !Number.isNaN(v.getTime()))
      : Array.isArray(value)
        ? value
            .map((v) => new Date(v))
            .filter((d) => !Number.isNaN(d.getTime()))
        : value,
  )
    <% } else { -%>
  @Type(() => Date)
    <% } -%>
  <% } else if (type === 'boolean') { -%>
  @Transform(({ value }) => {
    if (Array.isArray(value)) {
      return value.map((v) => String(v).toLowerCase() === 'true');
    }

    if (typeof value === 'string') {
      if (value.includes(',')) {
        return value
          .split(',')
          .map((v) => String(v).trim().toLowerCase() === 'true');
      }

      return value.toLowerCase() === 'true';
    }

    return value;
  })
  <% } else if (isArray) { -%>
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean)
      : Array.isArray(value)
        ? value.map((v) => String(v).trim()).filter(Boolean)
        : value,
  )
  <% } -%>
  <%= property %>?: <% if (isEnum && enumList.length > 0) { -%><%- enumList.map((v) => `'${v}'`).join(' | ') %><% } else { -%><%= type %><% } -%><% if (isArray) { -%>[]<% } -%>;
<% } -%>
