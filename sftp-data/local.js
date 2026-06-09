console.log('Hello from Local Area');


// 1. Hardcoded Secrets (Credenciales en texto plano)
const AWS_SECRET_KEY = "AKIAIOSFODNN7EXAMPLE";
const dbPassword = "super_admin_password_123!";

// 2. SQL Injection (Inyección SQL por concatenación de strings)
function getUser(req) {
    const username = req.body.username;
    // Pésima práctica: No usar consultas parametrizadas
    const query = "SELECT * FROM users WHERE username = '" + username + "'";
    db.execute(query);
}

// 3. Uso de Eval (Ejecución de código arbitrario)
function runUserCode(userInput) {
    eval(userInput);
}
