---
inject: true
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/infrastructure/persistence/relational/repositories/<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.repository.ts
before: \/\/ \<filtering-property \/\>
skip_if: filterOptions\.<%= property %>
---
<% if (kind === 'primitive' && isAddToFilters) { -%>
    <% if (isArray) { -%>
    if (Array.isArray(filterOptions.<%= property %>) && filterOptions.<%= property %>.length > 0) {
      queryBuilder.andWhere(
        `<%= h.inflection.camelize(name, true) %>.<%= property %> && :<%= property %>`,
        { <%= property %>: filterOptions.<%= property %> },
      );
    }
    <% } else if (type === 'string' && !isEnum) { -%>
    if (filterOptions.<%= property %>) {
      queryBuilder.andWhere(
        `<%= h.inflection.camelize(name, true) %>.<%= property %> ILIKE :<%= property %>`,
        { <%= property %>: `%${filterOptions.<%= property %>}%` },
      );
    }
    <% } else { -%>
    if (filterOptions.<%= property %> !== undefined) {
      queryBuilder.andWhere(
        `<%= h.inflection.camelize(name, true) %>.<%= property %> = :<%= property %>`,
        { <%= property %>: filterOptions.<%= property %> },
      );
    }
    <% } -%>
<% } -%>
