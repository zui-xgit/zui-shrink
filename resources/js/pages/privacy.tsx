import { Head } from '@inertiajs/react';

export default function Privacy() {
    return (
        <>
            <Head title="Privacy Policy" />
            <div className="mx-auto w-full max-w-3xl px-5 pt-12 pb-6 sm:px-8 sm:pt-16">
                <div className="mb-10">
                    <h1 className="text-3xl font-semibold tracking-tight text-balance text-zui-text sm:text-4xl">
                        Privacy Policy
                    </h1>
                    <p className="mt-3 text-base text-zui-muted">
                        How zui-shrink handles the files you add and the data
                        you provide.
                    </p>
                </div>
                <div className="space-y-10">
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            Information we collect
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                zui-shrink does not require an account. We do
                                not collect names, email addresses, or payment
                                details.
                            </p>
                            <p>
                                We do not sell or share personal information
                                with third parties.
                            </p>
                        </div>
                    </section>
                    <section>
                        <h2 className="text-xl font-semibold tracking-tight text-zui-text">
                            Files you add
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                Files you add are used only to convert them into
                                another format or to reduce their size, when you
                                choose those options.
                            </p>
                            <p>
                                Files are processed in memory and are not
                                written to disk or stored after your session
                                ends.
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
                            Changes to this policy
                        </h2>
                        <div className="mt-2 space-y-2 text-base text-zui-text">
                            <p>
                                We may update this policy from time to time.
                                Continued use of the service after an update
                                means you accept the revised policy.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}
