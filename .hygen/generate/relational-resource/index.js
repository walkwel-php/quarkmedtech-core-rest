const normalizeValue = (value) => {
    if (typeof value !== 'string') {
        return '';
    }

    return value.trim();
};

module.exports = {
    prompt: async ({ prompter, args }) => {
        if (Object.keys(args).length) {
            return Promise.resolve({
                name: normalizeValue(args.name),
                moduleLabel: normalizeValue(args.moduleLabel),
                permissionSubject: normalizeValue(args.permissionSubject),
                routePath: normalizeValue(args.routePath),
            });
        }

        const answers = await prompter.prompt([
            {
                type: 'input',
                name: 'name',
                message: "Resource name in singular PascalCase (e.g. 'Department')",
                validate: (input) => {
                    if (!normalizeValue(input)) {
                        return 'Resource name is required';
                    }

                    return true;
                },
                format: (input) => normalizeValue(input),
            },
            {
                type: 'input',
                name: 'moduleLabel',
                message:
                    'Audit module label (optional, defaults to pluralized human-readable name)',
                format: (input) => normalizeValue(input),
            },
            {
                type: 'input',
                name: 'permissionSubject',
                message:
                    "Permission subject (optional, defaults to plural_snake_case, e.g. 'departments')",
                format: (input) => normalizeValue(input),
            },
            {
                type: 'input',
                name: 'routePath',
                message:
                    "Route path (optional, defaults to plural-kebab-case, e.g. 'departments')",
                format: (input) => normalizeValue(input),
            },
        ]);

        return {
            name: answers.name,
            moduleLabel: answers.moduleLabel,
            permissionSubject: answers.permissionSubject,
            routePath: answers.routePath,
        };
    },
};
