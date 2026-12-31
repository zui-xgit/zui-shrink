import "vanilla-cookieconsent/dist/cookieconsent.css";
import { run, acceptedCategory, loadScript } from "vanilla-cookieconsent";

const loadAnalytics = () => {
    if (acceptedCategory("analytics"))
        loadScript("https://www.googletagmanager.com/gtag/js?id=G-XXXXXXX");
};

export const runCookieConsent = () => {
    return run({
        onConsent: loadAnalytics,
        onChange: loadAnalytics,

        guiOptions: {
            consentModal: {
                layout: "box",
                position: "bottom right",
                flipButtons: false,
                equalWeightButtons: true,
            },
            preferencesModal: {
                layout: "box",
                // position: 'left right',
                flipButtons: false,
                equalWeightButtons: true,
            },
        },

        categories: {
            necessary: {
                enabled: true, // this category is enabled by default
                readOnly: true, // this category cannot be disabled
            },
            analytics: {},
        },

        language: {
            default: "en",
            translations: {
                en: {
                    consentModal: {
                        title: "We use cookies",
                        description:
                            "We use cookies to make the site work and, with your consent, to understand how you use it.",
                        acceptAllBtn: "Accept all",
                        acceptNecessaryBtn: "Reject all",
                        showPreferencesBtn: "Manage preferences",
                    },
                    preferencesModal: {
                        title: "Cookie preferences",
                        acceptAllBtn: "Accept all",
                        acceptNecessaryBtn: "Reject all",
                        savePreferencesBtn: "Save preferences",
                        closeIconLabel: "Close",
                        sections: [
                            {
                                title: "Strictly necessary cookies",
                                description:
                                    "These cookies are essential for the website to work and cannot be disabled.",
                                linkedCategory: "necessary",
                            },
                            {
                                title: "Performance and analytics",
                                description:
                                    "These cookies collect information about how you use our website.",
                                linkedCategory: "analytics",
                            },
                        ],
                    },
                },
            },
        },
    });
};
