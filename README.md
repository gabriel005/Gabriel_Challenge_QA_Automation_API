# rodar de forma interativa
npx cypress open

# rodar a feature
npx cypress run --spec "cypress/e2e/features/api_flow.feature"

# rodar cenário específico
npx cypress run --env TAGS='@createUser' --spec "cypress/e2e/features/api_flow.feature"

