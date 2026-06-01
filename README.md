client:
1) npm create vite@latest - react/ts


server:
1) npm i express ws typescript @types/node @types/express @types/ws tsx
2) server/package.json:
    {
        "scripts": {
            "dev": "tsx watch index.ts",   разработка: перезапуск при сохранении файла
            "start": "tsx index.ts"        один запуск без watch 
        },
    }
3) server/index.ts: создаем переменные для серверов