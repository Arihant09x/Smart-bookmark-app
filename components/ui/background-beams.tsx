"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const BackgroundBeams = ({ className }: { className?: string }) => {
    return (
        <div
            className={cn(
                "absolute h-full w-full inset-0 bg-neutral-950 flex flex-col items-center justify-center antialiased overflow-hidden",
                className
            )}
        >
            <div className="absolute top-0 left-0 w-full h-full bg-neutral-950 opacity-50 z-0 pointer-events-none" />
            <div className="flex flex-row items-center justify-center w-full h-full absolute inset-0 z-0">
                {[...Array(5)].map((_, i) => (
                    <motion.div
                        key={"beam-" + i}
                        initial={{
                            opacity: 0,
                            scale: 0.5,
                            x: Math.random() * 400 - 200,
                            y: Math.random() * 400 - 200,
                        }}
                        animate={{
                            opacity: [0, 1, 0],
                            scale: [0.5, 1.5, 0.5],
                            x: Math.random() * 800 - 400,
                            y: Math.random() * 800 - 400,
                        }}
                        transition={{
                            duration: Math.random() * 10 + 10,
                            repeat: Infinity,
                            ease: "linear",
                            delay: i * 2,
                        }}
                        className="absolute w-[300px] h-[300px] bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-[100px] mix-blend-screen opacity-20"
                    />
                ))}
            </div>
            <div className="absolute h-full w-full inset-0 z-0 pointer-events-none">
                <svg
                    className="absolute w-full h-full opacity-[0.15]"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <defs>
                        <pattern
                            id="grid-pattern"
                            width="40"
                            height="40"
                            patternUnits="userSpaceOnUse"
                        >
                            <path
                                d="M0 40L40 0H20L0 20M40 40V20L20 40"
                                stroke="white"
                                strokeWidth="1"
                                fill="none"
                            />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid-pattern)" />
                </svg>
            </div>
        </div>
    );
};
