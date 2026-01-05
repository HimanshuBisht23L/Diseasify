import JWT from 'jsonwebtoken';

export const createToken = (user) => {
    return JWT.sign(
        { id: user._id, name: user.name, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    )
}

export const verifyToken = (token) => {
    return JWT.verify(
        token,
        process.env.JWT_SECRET
    )
}