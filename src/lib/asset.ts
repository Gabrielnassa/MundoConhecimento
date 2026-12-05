/** Caminho de um arquivo de `public/`, respeitando a base do build (`/` ou `./` na demonstração). */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '');
