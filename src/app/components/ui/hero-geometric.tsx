"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { Circle, Activity, Target, CheckSquare, Calendar, Brain, TrendingUp, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "./utils";

function ElegantShape({
    className,
    delay = 0,
    width = 400,
    height = 100,
    rotate = 0,
    gradient = "from-white/[0.08]",
    icon: Icon,
}: {
    className?: string;
    delay?: number;
    width?: number;
    height?: number;
    rotate?: number;
    gradient?: string;
    icon?: any;
}) {
    return (
        <motion.div
            initial={{
                opacity: 0,
                y: -150,
                rotate: rotate - 15,
            }}
            animate={{
                opacity: 1,
                y: 0,
                rotate: rotate,
            }}
            transition={{
                duration: 2.4,
                delay,
                ease: [0.23, 0.86, 0.39, 0.96],
                opacity: { duration: 1.2 },
            }}
            className={cn("absolute", className)}
        >
            <motion.div
                animate={{
                    y: [0, 15, 0],
                }}
                transition={{
                    duration: 12,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                }}
                style={{
                    width,
                    height,
                }}
                className="relative"
            >
                <div
                    className={cn(
                        "absolute inset-0 rounded-full flex items-center justify-center",
                        "bg-gradient-to-r to-transparent",
                        gradient,
                        "backdrop-blur-[4px] border-2 border-white/[0.15]",
                        "shadow-[0_8px_32px_0_rgba(255,255,255,0.1)]",
                        "after:absolute after:inset-0 after:rounded-full",
                        "after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2),transparent_70%)]"
                    )}
                >
                    {Icon && (
                        <Icon 
                            className="text-white/20" 
                            size={Math.min(width, height) * 0.4} 
                            style={{ transform: `rotate(${-rotate}deg)` }}
                        />
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
}

function HeroGeometric({
    badge = "Habitry Space",
    title1 = "Build Habits That",
    title2 = "Actually Last",
    children,
}: {
    badge?: string;
    title1?: string;
    title2?: string;
    children?: React.ReactNode;
}) {
    const [saveButtonColor, setSaveButtonColor] = useState("#7c3aed");
    const [isSaveClicked, setIsSaveClicked] = useState(false);

    const colorOptions = [
        "#7c3aed", // violet
        "#3b82f6", // blue
        "#10b981", // emerald
        "#f59e0b", // amber
        "#ec4899", // pink
        "#06b6d4", // cyan
    ];

    const handleSaveClick = () => {
        setIsSaveClicked(true);
        const currentIndex = colorOptions.indexOf(saveButtonColor);
        const nextColor = colorOptions[(currentIndex + 1) % colorOptions.length];
        setSaveButtonColor(nextColor);
        
        setTimeout(() => {
            setIsSaveClicked(false);
        }, 400);
    };

    const fadeUpVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: (i: number) => ({
            opacity: 1,
            y: 0,
            transition: {
                duration: 1,
                delay: 0.5 + i * 0.2,
                ease: [0.25, 0.4, 0.25, 1] as any,
            },
        }),
    };

    return (
        <div className="relative min-h-[80vh] w-full flex flex-col items-center justify-center overflow-hidden bg-[#030303]">
            {/* Multi-layered gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.08] via-transparent to-rose-500/[0.08] blur-3xl" />
            <div className="absolute inset-0 bg-gradient-to-tr from-violet-500/[0.04] via-transparent to-cyan-500/[0.04] blur-3xl" />

            {/* Decorative elements - Habit tracking themed */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {/* Main shapes with habit tracking icons */}
                <ElegantShape
                    delay={0.3}
                    width={600}
                    height={140}
                    rotate={12}
                    gradient="from-indigo-500/[0.15]"
                    className="left-[-10%] md:left-[-5%] top-[15%] md:top-[20%]"
                    icon={Activity}
                />

                <ElegantShape
                    delay={0.5}
                    width={500}
                    height={120}
                    rotate={-15}
                    gradient="from-rose-500/[0.15]"
                    className="right-[-5%] md:right-[0%] top-[70%] md:top-[75%]"
                    icon={Target}
                />

                <ElegantShape
                    delay={0.4}
                    width={300}
                    height={80}
                    rotate={-8}
                    gradient="from-violet-500/[0.15]"
                    className="left-[5%] md:left-[10%] bottom-[5%] md:bottom-[10%]"
                    icon={CheckSquare}
                />

                <ElegantShape
                    delay={0.6}
                    width={200}
                    height={60}
                    rotate={20}
                    gradient="from-amber-500/[0.15]"
                    className="right-[15%] md:right-[20%] top-[10%] md:top-[15%]"
                    icon={Calendar}
                />

                <ElegantShape
                    delay={0.7}
                    width={150}
                    height={40}
                    rotate={-25}
                    gradient="from-cyan-500/[0.15]"
                    className="left-[20%] md:left-[25%] top-[5%] md:top-[10%]"
                    icon={Brain}
                />
                
                <ElegantShape
                    delay={0.8}
                    width={250}
                    height={90}
                    rotate={35}
                    gradient="from-emerald-500/[0.15]"
                    className="right-[25%] md:right-[30%] bottom-[15%] md:bottom-[20%]"
                    icon={TrendingUp}
                />

                {/* Additional subtle decorative elements */}
                <motion.div
                    className="absolute w-96 h-96 rounded-full"
                    style={{
                        background: "radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)",
                        left: "10%",
                        top: "50%",
                        filter: "blur(60px)",
                    }}
                    animate={{
                        scale: [1, 1.1, 1],
                        opacity: [0.5, 0.7, 0.5],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "easeInOut",
                    }}
                />

                <motion.div
                    className="absolute w-72 h-72 rounded-full"
                    style={{
                        background: "radial-gradient(circle, rgba(244,63,94,0.08) 0%, transparent 70%)",
                        right: "5%",
                        top: "25%",
                        filter: "blur(50px)",
                    }}
                    animate={{
                        scale: [1, 0.9, 1],
                        opacity: [0.5, 0.6, 0.5],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "easeInOut",
                    }}
                />
            </div>

            {/* Content */}
            <div className="relative z-10 container mx-auto px-4 md:px-6 pt-24 pb-16">
                <div className="max-w-3xl mx-auto text-center">
                    <motion.div
                        custom={0}
                        variants={fadeUpVariants}
                        initial="hidden"
                        animate="visible"
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.08] mb-8 md:mb-12"
                    >
                        <Circle className="h-2 w-2 fill-rose-500/80" />
                        <span className="text-sm text-white/60 tracking-wide">
                            {badge}
                        </span>
                    </motion.div>

                    <motion.div
                        custom={1}
                        variants={fadeUpVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 md:mb-8 tracking-tight">
                            <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-white/80">
                                {title1}
                            </span>
                            <br />
                            <span
                                className={cn(
                                    "bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-white/90 to-rose-300 "
                                )}
                            >
                                {title2}
                            </span>
                        </h1>
                    </motion.div>

                    <motion.div
                        custom={2}
                        variants={fadeUpVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        <p className="text-base sm:text-lg md:text-xl text-white/40 mb-10 leading-relaxed font-light tracking-wide max-w-xl mx-auto px-4">
                            Habitry is a personal habit tracker that combines streak motivation,
                            beautiful analytics, and a distraction-free interface — so you can
                            focus on becoming your best self.
                        </p>
                    </motion.div>

                    {/* Save Button with Color Change */}
                    <motion.div
                        custom={3}
                        variants={fadeUpVariants}
                        initial="hidden"
                        animate="visible"
                        className="flex flex-col items-center gap-4"
                    >
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={handleSaveClick}
                            className="px-8 py-3 rounded-xl text-white font-semibold text-lg flex items-center gap-2 transition-all shadow-lg"
                            style={{ 
                                background: saveButtonColor,
                            }}
                            animate={{
                                boxShadow: isSaveClicked 
                                    ? `0 0 40px ${saveButtonColor}60` 
                                    : `0 0 20px ${saveButtonColor}40`,
                            }}
                        >
                            <Save size={20} />
                            Save & Build
                        </motion.button>
                        <p className="text-xs text-white/30">
                            Click to cycle through colors
                        </p>
                    </motion.div>
                    
                    <motion.div
                        custom={4}
                        variants={fadeUpVariants}
                        initial="hidden"
                        animate="visible"
                    >
                        {children}
                    </motion.div>
                </div>
            </div>

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-[#030303]/80 pointer-events-none" />
        </div>
    );
}

export { HeroGeometric };
