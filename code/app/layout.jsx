import "./globals.css";
import { AOSProvider } from "@/Provider/AosProvider";
import UserProvider from "@/Provider/UserProvider";

export const metadata = {
  title: "Diseasify - AI-Powered Agriculture Platform",
  description: "AI-powered plant disease detection, soil analysis, weather forecasting and market information for farmers",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-poppins bg-gray-50">
        <UserProvider>
          <AOSProvider>
            {children}
          </AOSProvider>
        </UserProvider>
      </body>
    </html>
  );
}
