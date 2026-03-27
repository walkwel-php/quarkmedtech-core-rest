---
inject: true
to: src/<%= h.inflection.transform(name, ['pluralize', 'underscore', 'dasherize']) %>/dto/create-<%= h.inflection.transform(name, ['underscore', 'dasherize']) %>.dto.ts
after: export class Create<%= name %>Dto
---

<% if (isAddToDto) { -%>
  <% const enumList = (enumValues || '').split(',').map((v) => v.trim()).filter(Boolean); -%>
  <% const enumLiteral = enumList.map((v) => `'${v}'`).join(' | '); -%>
  @ApiProperty({
    required: <%= !(isOptional || isNullable) %>,
    <% if (kind === 'primitive' && isEnum && enumList.length > 0) { -%>
    enum: [<%- enumList.map((v) => `'${v}'`).join(', ') %>],
    <% } -%>
    <% if (kind === 'primitive' && isArray) { -%>
    isArray: true,
    <% } -%>
    type: () =>
      <% if (kind === 'primitive') { -%>
        <% if (type === 'string') { -%>
          String,
        <% } else if (type === 'number') { -%>
          Number,
        <% } else if (type === 'boolean') { -%>
          Boolean,
        <% } else if (type === 'Date') { -%>
          Date,
        <% } -%>
      <% } else if (kind === 'reference' || kind === 'duplication') { -%>
        <% if (referenceType === 'oneToMany' || referenceType === 'manyToMany') { -%>
          [<%= type %>Dto],
        <% } else { -%>
          <%= type %>Dto,
        <% } -%>
      <% } -%>
  })
<% } -%>

<% if (isAddToDto) { -%>
  <% const enumList = (enumValues || '').split(',').map((v) => v.trim()).filter(Boolean); -%>
  <% const enumLiteral = enumList.map((v) => `'${v}'`).join(' | '); -%>
  <% if (isOptional || isNullable) { -%>
    @IsOptional()
  <% } -%>
  <% if (kind === 'primitive') { -%>
    <% if (isArray) { -%>
      @IsArray()
    <% } -%>
    <% if (isEnum && enumList.length > 0) { -%>
      @IsEnum([<%- enumList.map((v) => `'${v}'`).join(', ') %>], { each: <%= isArray %> })
    <% } -%>
    <% if (type === 'string') { -%>
      <% if (!isEnum) { -%>
        @IsString(<% if (isArray) { -%>{ each: true }<% } -%>)
      <% } -%>
    <% } else if (type === 'number') { -%>
      <% if (isArray) { -%>
        @IsNumber({}, { each: true })
      <% } else { -%>
        @IsNumber()
      <% } -%>
    <% } else if (type === 'boolean') { -%>
      <% if (isArray) { -%>
        @IsBoolean({ each: true })
      <% } else { -%>
        @IsBoolean()
      <% } -%>
    <% } else if (type === 'Date') { -%>
      @Transform(({ value }) => new Date(value))
      <% if (isArray) { -%>
        @IsDate({ each: true })
      <% } else { -%>
        @IsDate()
      <% } -%>
    <% } -%>
  <% } else if (kind === 'reference' || kind === 'duplication') { -%>
    @ValidateNested()
    @Type(() => <%= type %>Dto)
    <% if (referenceType === 'oneToMany' || referenceType === 'manyToMany') { -%>
      @IsArray()
    <% } else { -%>
      @IsNotEmptyObject()
    <% } -%>
  <% } -%>
<% } -%>

<% if (kind === 'reference' || kind === 'duplication') { -%>
  <%= property %><% if (!isAddToDto || isOptional) { -%>?<% } -%>: <%= type %>Dto<% if (referenceType === 'oneToMany' || referenceType === 'manyToMany') { -%>[]<% } -%> <% if (isNullable) { -%> | null<% } -%>;
<% } else { -%>
  <% const enumList = (enumValues || '').split(',').map((v) => v.trim()).filter(Boolean); -%>
  <% const enumLiteral = enumList.map((v) => `'${v}'`).join(' | '); -%>
  <%= property %><% if (!isAddToDto || isOptional) { -%>?<% } -%>: <% if (isEnum && enumLiteral) { -%><%- enumLiteral %><% } else { -%><%= type %><% } -%><% if (isArray) { -%>[]<% } -%> <% if (isNullable) { -%> | null<% } -%>;
<% } -%>
