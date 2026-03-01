module.exports = {
  apps: [
    {
      name: 'duduang-backend',
      script: 'src/server.js',
      cwd: '/srv/duduang/backend',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 5008,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 5008,
      },
      error_file: '../logs/backend-err.log',
      out_file: '../logs/backend-out.log',
      log_file: '../logs/backend-combined.log',
      time: true,
      watch: false,
      ignore_watch: ['node_modules', 'logs'],
      max_memory_restart: '1G',
      restart_delay: 4000,
      max_restarts: 10,
      min_uptime: '10s',
    },
  ],
};

