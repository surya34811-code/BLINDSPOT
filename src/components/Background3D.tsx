"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

function WireframeCube({
  size,
  className,
  duration = 22,
  delay = 0,
}: {
  size: number;
  className: string;
  duration?: number;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const half = size / 2;

  const faces = [
    `translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];

  return (
    <div className={`perspective-stage pointer-events-none absolute ${className}`}>
      <motion.div
        style={{ width: size, height: size }}
        className="preserve-3d relative"
        animate={
          prefersReduced
            ? { rotateX: 28, rotateY: 36 }
            : {
                rotateX: [18, 198, 378],
                rotateY: [25, 205, 385],
                rotateZ: [0, 90, 180],
                y: [0, -18, 0],
              }
        }
        transition={
          prefersReduced
            ? undefined
            : {
                duration,
                delay,
                repeat: Infinity,
                ease: "linear",
              }
        }
      >
        {faces.map((transform, idx) => (
          <div
            key={idx}
            style={{ width: size, height: size, transform }}
            className="absolute inset-0 rounded-xl border border-[#789575]/35 bg-[#789575]/[0.04]"
          />
        ))}
      </motion.div>
    </div>
  );
}

export function Background3D() {
  const prefersReduced = useReducedMotion();
  const pathname = usePathname();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useSpring(mouseX, { stiffness: 45, damping: 18 });
  const rotateX = useSpring(mouseY, { stiffness: 45, damping: 18 });

  useEffect(() => {
    if (prefersReduced) return;
    function handleMove(e: PointerEvent) {
      const nx = (e.clientX / window.innerWidth - 0.5) * 8;
      const ny = -(e.clientY / window.innerHeight - 0.5) * 8;
      mouseX.set(nx);
      mouseY.set(ny);
    }
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [mouseX, mouseY, prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="perspective-stage pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#E5E8CE]"
    >
      {/* Interactive 3D Parallax Camera Stage + Route-change 3D Transition */}
      <motion.div
        key={pathname}
        initial={prefersReduced ? false : { opacity: 0.72, scale: 0.97, rotateX: 4 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={prefersReduced ? undefined : { rotateX, rotateY }}
        className="preserve-3d relative h-full w-full"
      >
        {/* Tilted 3D Perspective Floor Plane */}
        <div className="perspective-stage absolute inset-x-[-20%] -bottom-32 h-[68vh]">
          <motion.div
            animate={
              prefersReduced
                ? undefined
                : {
                    backgroundPosition: ["0px 0px", "56px 56px"],
                  }
            }
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            style={{
              transform: "rotateX(68deg) translateZ(-40px)",
              maskImage:
                "radial-gradient(ellipse 75% 75% at 50% 45%, #000 35%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 75% at 50% 45%, #000 35%, transparent 100%)",
            }}
            className="detective-grid-3d h-full w-full"
          />
        </div>

        {/* 3D Gyroscope Radar Rings */}
        <div className="perspective-stage absolute top-[12%] right-[8%] h-72 w-72 sm:h-96 sm:w-96">
          <motion.div
            animate={
              prefersReduced
                ? { rotateX: 65, rotateY: 18 }
                : { rotateX: [62, 74, 62], rotateY: [-18, 18, -18], rotateZ: [0, 360] }
            }
            transition={
              prefersReduced
                ? undefined
                : { duration: 24, repeat: Infinity, ease: "linear" }
            }
            className="preserve-3d h-full w-full rounded-full border-2 border-[#789575]/25"
          >
            <motion.div
              animate={
                prefersReduced
                  ? undefined
                  : { rotateZ: [360, 0], rotateY: [25, -25, 25] }
              }
              transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
              className="m-8 h-[calc(100%-4rem)] w-[calc(100%-4rem)] rounded-full border border-dashed border-[#789575]/35"
            />
          </motion.div>
        </div>

        {/* Floating 3D Wireframe Cubes */}
        <WireframeCube size={108} className="top-[18%] left-[7%]" duration={26} />
        <WireframeCube
          size={76}
          className="bottom-[22%] right-[14%]"
          duration={20}
          delay={1.5}
        />
        <WireframeCube
          size={58}
          className="top-[58%] left-[20%] hidden md:block"
          duration={18}
          delay={0.8}
        />

        {/* Soft 3D Ambient Depth Orbs strictly in #789575 */}
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { scale: [1, 1.12, 1], opacity: [0.1, 0.18, 0.1] }
          }
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-24 left-[18%] h-[28rem] w-[28rem] rounded-full bg-[#789575]/15 blur-[110px]"
        />
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : { scale: [1.05, 0.95, 1.05], opacity: [0.08, 0.16, 0.08] }
          }
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute right-[10%] bottom-[-8rem] h-[30rem] w-[30rem] rounded-full bg-[#789575]/15 blur-[120px]"
        />
      </motion.div>
    </div>
  );
}
