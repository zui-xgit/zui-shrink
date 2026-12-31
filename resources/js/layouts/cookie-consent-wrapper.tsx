import { runCookieConsent } from "@/cookieconsent-config";
import { useEffect, type ReactNode } from "react";

const COOKIE_CONSENT_DELAY_MS = 2000;

interface CookieConsentWrapperProps {
    children?: ReactNode;
}

const CookieConsentWrapper = ({ children }: CookieConsentWrapperProps) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            runCookieConsent();
        }, COOKIE_CONSENT_DELAY_MS);

        return () => clearTimeout(timer);
    }, []);
    return <>{children}</>;
};

export default CookieConsentWrapper;
