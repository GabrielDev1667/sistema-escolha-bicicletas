const jwt = require('jsonwebtoken');

// Middleware de autenticação JWT
// Protege as rotas que precisam de login
function autenticarToken(req, res, next) {
  // O token vem no header: Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // pega só o token

  if (!token) {
    return res.status(401).json({ 
      erro: 'Token não informado. Faça login para acessar este recurso.' 
    });
  }

  try {
    // Verifica se o token é válido
    const usuarioDecodificado = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = usuarioDecodificado; // coloca os dados do usuário na requisição
    next(); // continua para a rota
  } catch (erro) {
    return res.status(403).json({ 
      erro: 'Token inválido ou expirado.' 
    });
  }
}

module.exports = { autenticarToken };
