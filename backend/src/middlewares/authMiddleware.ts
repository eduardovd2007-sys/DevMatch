import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extender la interfaz Request para incluir la propiedad user que añadiremos tras verificar el token
export interface AuthRequest extends Request {
  user?: any;
}

export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // El token normalmente viene en el header 'Authorization' con el formato: 'Bearer <token>'
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Acceso denegado. No se proporcionó un token o el formato es incorrecto.' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Acceso denegado. Token faltante.' });
    }

    // Verificar el token usando la clave secreta
    const secret = process.env.JWT_SECRET || 'mi_clave_secreta_devmatch'; // NOTA: Idealmente siempre debe existir en el .env
    const decoded = jwt.verify(token, secret);

    // Añadimos el payload decodificado a la request para que el siguiente controlador pueda usarlo
    req.user = decoded;

    next(); // Pasar el control a la siguiente función (el controlador de la ruta)
  } catch (error) {
    console.error('Error al verificar el token:', error);
    return res.status(403).json({ error: 'Token inválido o ha expirado.' });
  }
};
