'use client'

import 'aos/dist/aos.css';
import Aos from "aos";
import { useEffect } from "react";

export const AOSProvider = ({ children }) => {
    useEffect(() => {
        Aos.init({
            once: false
        });
    }, []);

    return children;
}