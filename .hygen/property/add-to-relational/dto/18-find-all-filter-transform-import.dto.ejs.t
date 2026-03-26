---
inject: true
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/dto/find-all-<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>.dto.ts
before: "} from 'class-transformer'"
skip_if: \Transform,
---
<% if (kind === 'primitive' && isAddToFilters && (isArray || type === 'boolean')) { -%>
  Transform,
<% } -%>
