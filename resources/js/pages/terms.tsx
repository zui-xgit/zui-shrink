import { Head } from '@inertiajs/react';

export default function Terms() {
    return (
        <>
            <Head title="Terms of Service" />
            <div className="mx-auto w-full max-w-3xl px-5 pt-12 pb-6 sm:px-8 sm:pt-16">
                <div className="mb-10">
                    <h1 className="text-3xl font-semibold tracking-tight text-balance text-zui-text sm:text-4xl">
                        Terms of Service
                    </h1>
                    <p className="mt-3 text-base text-zui-muted">
                        The rules for using the zui-shrink conversion tools.
                    </p>
                </div>
                <div className="space-y-10">
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            Acceptance of these terms
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>By using zui-shrink you agree to these terms.</p>
                        </div>
                    </section>
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            The service
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                zui-shrink converts and compresses images. It
                                does not require an account, and files are
                                processed in memory.
                            </p>
                        </div>
                    </section>
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            Acceptable use
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                You agree not to use zui-shrink for unlawful
                                purposes or to disrupt the service.
                            </p>
                            <p>
                                You also agree not to add files that are not
                                images or that exceed the size or count limits.
                            </p>
                        </div>
                    </section>
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            Your files and rights
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                You keep all rights to the files you add.
                                zui-shrink claims no ownership over them.
                            </p>
                        </div>
                    </section>
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            No warranty
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                The service is provided without warranties of
                                any kind, express or implied.
                            </p>
                        </div>
                    </section>
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            Limitation of liability
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                zui-shrink is not liable for any damages arising
                                from your use of the service.
                            </p>
                        </div>
                    </section>
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            Changes to these terms
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                We may update these terms from time to time.
                                Continued use of the service after an update
                                means you accept the revised terms.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
