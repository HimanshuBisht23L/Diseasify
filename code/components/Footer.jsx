import { Briefcase, GitHub, Linkedin } from "react-feather";
import { useRouter } from "next/navigation";
import Link from "next/link";

export const Footer = () => {

    const router = useRouter();

    const scrollToContact = (e) => {
        e.preventDefault();

        if (window.location.pathname !== "/") {
            router.push("/?scrollTo=contact");
            router.refresh();
        }

        document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
    }

    const scrollToFeatures = (e) => {
        e.preventDefault();
        document.getElementById("features").scrollIntoView({ behavior: "smooth" });
    }

    const scrollToHome = (e) => {
        e.preventDefault();

        if (window.location.pathname !== "/") {
            router.push("/");
        }

        document.getElementById("home").scrollIntoView({ behavior: "smooth" });
    }

    return (
        <footer className="bg-[var(--color-primary)] text-white py-6 px-6 pt-12">
            <div className="max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="md:col-span-2">
                        <h3 className="text-2xl font-bold mb-4">Agro AI</h3>
                        <p className="opacity-80 mb-6">Empowering farmers with AI technology to improve crop health and increase income through data-driven agriculture solutions.</p>
                        <div className="flex space-x-4">
                            <a target="__blank" href="https://e-portfolio23.pages.dev" className="social-icon">
                                <Briefcase className="w-5 h-5" />
                            </a>
                            <a target="__blank" href="https://github.com/HimanshuBisht23L" className="social-icon">
                                <GitHub className="w-5 h-5" />
                            </a>
                            <a target="__blank" href="https://www.linkedin.com/in/himanshu-bisht-a6b7b8347" className="social-icon">
                                <Linkedin className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold text-lg mb-4">Quick Links</h4>
                        <ul className="space-y-2">
                            <li><a onClick={scrollToHome} className="cursor-pointer footer-link opacity-80 hover:opacity-100">Home</a></li>
                            <li><Link href="/about" className="footer-link opacity-80 hover:opacity-100">About Us</Link></li>
                            <li><a onClick={scrollToFeatures} className="footer-link opacity-80 hover:opacity-100">Features</a></li>
                            <li><a onClick={scrollToContact} className="cursor-pointer footer-link opacity-80 hover:opacity-100">Contact</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-semibold text-lg mb-4">Legal</h4>
                        <ul className="space-y-2">
                            <li><a href="#" className="footer-link opacity-80 hover:opacity-100">Privacy Policy</a></li>
                            <li><a href="#" className="footer-link opacity-80 hover:opacity-100">Terms of Service</a></li>
                            <li><a href="#" className="footer-link opacity-80 hover:opacity-100">Cookie Policy</a></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-white/20 mt-12 pt-8 text-center opacity-80">
                    <p>© 2025 Agro AI. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
