import type {NodePlopAPI} from 'plop'

export default async function (plop: NodePlopAPI) {
    plop.setGenerator("game", {
        description: "generates all skeleton files for a new game",
        prompts: [
            {
                type: "input",
                name: "name",
                message: "What is the name of the game?",
            },
            {
                type: "number",
                name: "id",
                message: "What is the id of the game?",
            }
        ],
        actions: [
            // create container
            {
                type: "append",
                path: "types/gameModels.ts",
                template: "export interface {{pascalCase name}}Container extends EditorContainer {}"
            },

            // vue files
            {
                type: "add",
                path: "components/games/{{dashCase name}}/{{pascalCase name}}Editor.vue",
                templateFile: "templates/game/editor.vue.hbs"
            },
            {
                type: "add",
                path: "components/games/{{dashCase name}}/{{pascalCase name}}Game.vue",
                templateFile: "templates/game/game.vue.hbs"
            },
            {
                type: "add",
                path: "components/games/{{dashCase name}}/{{pascalCase name}}Icon.vue",
                templateFile: "templates/game/icon.vue.hbs"
            },
            {
                type: "add",
                path: "components/games/{{dashCase name}}/{{pascalCase name}}Preview.vue",
                templateFile: "templates/game/preview.vue.hbs"
            },
            {
                type: "add",
                path: "components/games/{{dashCase name}}/{{pascalCase name}}Summary.vue",
                templateFile: "templates/game/summary.vue.hbs"
            },

            // client implementations
            {
                type: "add",
                path: "utils/game/impl/Client{{pascalCase name}}Game.ts",
                templateFile: "templates/game/clientGame.hbs"
            },
            {
                type: 'append',
                path: 'utils/game/ClientGameRegistry.ts',
                pattern: /\/\/ AUTO-GENERATED GAME IMPORT/,
                template: 'import {Client{{pascalCase name}}Game} from "~/utils/game/impl/Client{{pascalCase name}}Game";',
                separator: '\n',
            },
            {
                type: 'append',
                path: 'utils/game/ClientGameRegistry.ts',
                pattern: /\/\/ AUTO-GENERATED GAME DEFINITIONS/,
                template: '    public {{pascalCase name}}Def = new Client{{pascalCase name}}Game();',
                separator: '\n',
            },
            {
                type: 'append',
                path: 'utils/game/ClientGameRegistry.ts',
                pattern: /\/\/ AUTO-GENERATED GAME REGISTRATION/,
                template: '            this.{{pascalCase name}}Def,',
                separator: '\n',
            },

            // server implementation
            {
                type: "add",
                path: "server/utils/game/impl/Server{{pascalCase name}}Game.ts",
                templateFile: "templates/game/serverGame.hbs"
            },
            {
                type: 'append',
                path: 'server/utils/game/serverGameRegistry.ts',
                pattern: /\/\/ AUTO-GENERATED GAME IMPORT/,
                template: 'import {Server{{pascalCase name}}Game} from "~/server/utils/game/impl/Server{{pascalCase name}}Game";',
                separator: '\n',
            },
            {
                type: 'append',
                path: 'server/utils/game/serverGameRegistry.ts',
                pattern: /\/\/ AUTO-GENERATED GAME DEFINITIONS/,
                template: '        new Server{{pascalCase name}}Game(),',
                separator: '\n',
            },

            // validator
            {
                type: 'append',
                path: 'shared/gameValidators.ts',
                pattern: /\/\/ AUTO-GENERATED CONTAINER/,
                template: '    {{pascalCase name}}Container,',
                separator: '\n',
            },
            {
                type: 'append',
                path: 'shared/gameValidators.ts',
                template: `export function validate{{pascalCase name}}(container: {{pascalCase name}}Container): string[] {
    const errors: string[] = []

    return errors
}`,
            },

            // game registrations
            {
                type: 'append',
                path: 'shared/games.ts',
                pattern: /\/\/ AUTO-GENERATED VALIDATE IMPORT/,
                template: '    validate{{pascalCase name}},',
                separator: '\n',
            },
            {
                type: 'append',
                path: 'shared/games.ts',
                pattern: /\/\/ AUTO-GENERATED GAME DEFINITION/,
                template: `    {{pascalCase name}}: {
        id: {{id}},
        name: "{{pascalCase name}}",
        validator: validate{{pascalCase name}}
    },`,
                separator: '\n',
            }
        ],
    })
}

