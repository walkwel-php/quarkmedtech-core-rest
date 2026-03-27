---
inject: true
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/dto/find-all-<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.dto.ts
after: export interface I<%= h.inflection.transform(name, ['pluralize']) %>Filters {
skip_if: '\s<%= property %>\?:'
---
<% if (kind === 'primitive' && isAddToFilters) { -%>
  <% const enumList = (enumValues || '').split(',').map((v) => v.trim()).filter(Boolean); -%>
  <% const enumLiteral = enumList.map((v) => `'${v}'`).join(' | '); -%>
  <%= property %>?: <% if (isEnum && enumLiteral) { -%><%- enumLiteral %><% } else { -%><%= type %><% } -%><% if (isArray) { -%>[]<% } -%>;
<% } -%>
