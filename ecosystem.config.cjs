


module.exports = {
  apps: [
    {
      name: "integracao-bling",
      script: "./dist/server.js", // Caminho para o arquivo compilado
      cwd: "./",                  // Garante que o diretório de trabalho seja a raiz do projeto
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      watch: false,               // Em produção, manter false
      max_memory_restart: "1G",
      restart_delay: 5000,        // Aguarda 5 segundos antes de reiniciar em caso de erro
      
      // Configurações de LOG
      // Nota: /dev/null desativa os logs. Se precisar debugar, comente essas linhas ou aponte para um arquivo.
      out_file: "/dev/null",
      error_file: "/dev/null",
    
      // Variáveis de ambiente
      env: {
        NODE_ENV: "production",
        PORT: 8000 // Se o seu server usar process.env.PORT
      }
    }
  ]
}

 