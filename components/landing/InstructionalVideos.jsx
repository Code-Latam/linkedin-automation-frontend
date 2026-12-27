export default function InstructionalVideos() {
    return (
        <section id="videos" className="relative overflow-hidden py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="text-center mb-16">
                    <h2 className="text-3xl sm:text-4xl font-semibold text-white mb-4">
                        Instructional Videos
                    </h2>
                    <p className="text-gray-400 max-w-2xl mx-auto">
                        Learn how to get the most out of Meeting Maker with step-by-step walkthroughs.
                    </p>
                </div>

                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">

                    {/* Video 1 */}
                    <div className="space-y-4">
                        <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
                            <iframe
                                className="w-full h-full"
                                src="https://www.youtube.com/embed/uu9_BWFRmwc"
                                title="General Overview of The Meeting Maker"
                                frameBorder="0"
                                allowFullScreen
                            />
                        </div>
                        <h3 className="text-lg font-semibold text-white">
                            General Overview of The Meeting Maker
                        </h3>
                    </div>

                    {/* Instructional Guides — linked card that opens YouTube in a new tab */}
                    <div className="space-y-4">
                        <a
                            href="https://www.youtube.com/@meetingmaker/playlists"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group relative block aspect-video w-full rounded-xl overflow-hidden bg-black"
                        >
                            <img
                                src="https://img.youtube.com/vi/v3A3dt7w18A/maxresdefault.jpg"
                                alt="Instructional Guides on YouTube"
                                className="w-full h-full object-cover opacity-80 transition group-hover:opacity-100 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="flex items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-white font-semibold transition group-hover:bg-red-700">
                                    ▶ Watch on YouTube
                                </span>
                            </div>
                        </a>
                        <h3 className="text-lg font-semibold text-white">
                            Instructional Guides
                        </h3>
                    </div>

                </div>

            </div>
        </section>
    );
}