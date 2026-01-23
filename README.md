# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Documentation d'architecture

Voir `../ARCHITECTURE.md` pour une vue d'ensemble des 3 depots et du role du back/front.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


To run, create .env to the root folder of the project
```
POSTGRESQL_ADDON_URI=postgres://uxowcfbh6uygzbphuykw:CKDdIlMUaivZ4v0KqoGZ@byrrlxg5ksvevfmecvht-postgresql.services.clever-cloud.com:7791/byrrlxg5ksvevfmecvht
LINKER_DOMAIN_PORT=app-3774205f-8643-465d-bcb9-9704074c1fdd.cleverapps.io:16180
```

To generate gRPC processes via proto file (in webapp/back folder) :
```bash
protoc -I proto --go_out=./grpc/ --go-grpc_out=./grpc/ --go_opt=paths=source_relative --go-grpc_opt=paths=source_relative link_process.proto && protoc -I proto --go_out=./grpc/ --go-grpc_out=./grpc/ --go_opt=paths=source_relative --go-grpc_opt=paths=source_relative categorization_process.proto
```
