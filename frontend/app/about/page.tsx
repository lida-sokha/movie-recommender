"use client";

import Image from "next/image";
import { Navigation } from "@/components/Navigation";
import background from "../../public/image/purpleBg.jpg";
import Link from "next/link";
import movieSvg from "../../public/svg/movie.svg";
import aiSvg from "../../public/svg/ai.svg";
import sparkles from "../../public/svg/sparkles.svg";
import team from "../../public/image/teamMember.jpg";
import mission1 from "../../public/image/Mission.jpg";
import mission2 from "../../public/image/Mission1.jpg";
import mission3 from "../../public/image/Mission2.jpg";

const steps = [
  {
    svg: movieSvg,
    title: "Choose Movies",
    description:
      "Explore movies and interact with content that matches your interests.",
  },
  {
    svg: aiSvg,
    title: "AI Analyzes Preferences",
    description:
      "Our recommendation model identifies patterns and similarities between users.",
  },
  {
    svg: sparkles,
    title: "Get Recommendations",
    description:
      "Receive personalized movie suggestions tailored to your taste.",
  },
];

const timeline = [
  {
    year: "Jan - 2025",
    title: "Data Science Course",
    description:
      "The project began as part of a Data Science learning journey.",
  },
  {
    year: "Feb - 2025",
    title: "Recommendation Model",
    description:
      "Built a machine learning model capable of suggesting movies based on user preferences.",
  },
  {
    year: "May - June 2026",
    title: "Model Improvement",
    description:
      "Continued training and refining the recommendation engine after the course ended.",
  },
  {
    year: "July - 2026",
    title: "Website Launch",
    description:
      "Transformed the project into a platform where movie lovers can discover new films.",
  },
];

export default function AboutUs() {
  return (
    <>
      <Navigation />

      <main className="bg-white">
        {/* Hero */}
        <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden">
          <Image
            src={background}
            alt="Background"
            fill
            priority
            className="object-cover"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/60" />

          {/* Content */}
          <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
            <h1 className="text-5xl font-bold text-white md:text-7xl">
              About Us
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-200">
              We use data science and machine learning to help movie lovers find
              films they'll actually enjoy.
            </p>

            <div className="mt-10">
              <Link
                href="/"
                className="inline-flex items-center rounded-xl bg-purple-600 px-8 py-4 font-semibold text-white transition hover:bg-purple-700"
              >
                Explore Movies
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="mx-auto max-w-7xl px-6 py-24">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-marquee">How It Works</h2>
            <p className="mt-4 text-gray-600">
              Discover movies through intelligent recommendations.
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.title}
                className="rounded-3xl border border-gray-200 p-8 text-center shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="mb-4 flex justify-center">
                  <Image
                    src={step.svg}
                    alt={step.title}
                    width={48}
                    height={48}
                  />
                </div>

                <h3 className="mb-4 text-2xl font-bold text-marquee-bright">
                  {step.title}
                </h3>

                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section className="bg-gray-50 py-24 ">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="mb-16 text-center text-4xl font-bold text-marquee">
              Our Journey
            </h2>
            <div className="grid items-start gap-12 md:grid-cols-2">
              {/* Left Side - Image */}
              <div>
                <Image
                  src={team}
                  alt="Team"
                  className="h-full w-full rounded-3xl object-cover shadow-xl"
                />
              </div>

              <div className="relative border-l-4 border-purple-600 pl-10">
                {timeline.map((item) => (
                  <div key={item.title} className="relative mb-14">
                    <div className="absolute -left-[53px] h-6 w-6 rounded-full border-4 border-purple-600 bg-white" />

                    <span className="text-sm font-semibold text-purple-600">
                      {item.year}
                    </span>

                    <h3 className="mt-2 text-2xl font-bold text-marquee-bright">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-gray-600">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="py-24 bg-white">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid items-center gap-16 md:grid-cols-2">
              <div>
                <h2 className="mt-6 text-4xl font-bold text-marquee md:text-5xl">
                  Helping Movie Lover Discover Their Next Favorite Film
                </h2>
                <p className="mt-8 text-lg leading-relaxed text-gray-600">
                  We believe finding a great movie should be exciting, not
                  frustrating. Our mission is to connect movie enthusiasts with
                  films they will genuinely enjoy through intelligent
                  recommendations powered by data science and machine learning.
                </p>
                <p className="mt-6 text-lg leading-relaxed text-gray-600">
                  Instead of spending hour scrolling through endless
                  options,users can discover movies that match their teastes and
                  uncover hidden gems they might otherwise miss.
                </p>
              </div>
              {/* Right Images */}
              <div className="grid grid-cols-2 gap-4">
                <Image
                  src={mission2}
                  alt="mission"
                  className="h-48 w-full rounded-xl object-cover shadow-xl"
                />
                <Image
                  src={mission3}
                  alt="mission"
                  className="h-48 w-full rounded-xl object-cover shadow-xl"
                />
                <div className="col-span-2">
                  <Image
                    src={mission1}
                    alt="Mission"
                    className="h-48 w-full rounded-xl object-cover shadow-xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
