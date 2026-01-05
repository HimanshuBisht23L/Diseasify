'use client';

import { createContext, useEffect, useState } from "react";

export const userContext = createContext();

function UserProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isAuthenticate, setIsAuthenticate] = useState(false);

    useEffect(() => {
        checkAuth();
    }, []);

    async function checkAuth() {
        const res = await fetch("/api/auth/isAuth");
        const data = await res.json();

        if (data.success) {
            setUser(data.user);
            setIsAuthenticate(true);
        } else {
            setUser(null);
            setIsAuthenticate(false);
        }
    }

    return (
        <userContext.Provider value={{ user, checkAuth, isAuthenticate }}>
            {children}
        </userContext.Provider>
    );
}

export default UserProvider;
