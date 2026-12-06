import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';

export const HOVER_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 30,
  mass: 0.6,
};

export const SOFT_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 26,
  mass: 0.8,
};

interface LuminousManuscriptCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  as?: 'button' | 'div' | 'aside';
  type?: 'button' | 'submit';
  tiltIntensity?: number;
  showFiligree?: boolean;
}

/**
 * Interactive manuscript card with cursor-tracking lantern glow,
 * subtle 3D perspective tilt, and SVG geometric corner filigree draw on hover.
 */
export const LuminousManuscriptCard: React.FC<LuminousManuscriptCardProps> = ({
  children,
  className = '',
  onClick,
  as = 'button',
  type = 'button',
  tiltIntensity = 3.2,
  showFiligree = true,
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const smoothX = useSpring(mouseX, { stiffness: 300, damping: 28 });
  const smoothY = useSpring(mouseY, { stiffness: 300, damping: 28 });

  const rotateX = useTransform(smoothY, [0, 1], [tiltIntensity, -tiltIntensity]);
  const rotateY = useTransform(smoothX, [0, 1], [-tiltIntensity, tiltIntensity]);

  const lightSpotlight = useMotionTemplate`radial-gradient(240px circle at ${spotX}px ${spotY}px, rgba(30, 58, 138, 0.13), transparent 72%)`;
  const darkSpotlight = useMotionTemplate`radial-gradient(260px circle at ${spotX}px ${spotY}px, rgba(200, 162, 91, 0.18), transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    spotX.set(relX);
    spotY.set(relY);
    mouseX.set(Math.min(1, Math.max(0, relX / rect.width)));
    mouseY.set(Math.min(1, Math.max(0, relY / rect.height)));
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const sharedProps = {
    ref: containerRef as React.RefObject<never>,
    onMouseMove: handleMouseMove,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onClick,
    whileHover: { y: -4 },
    whileTap: onClick ? { scale: 0.988 } : undefined,
    transition: HOVER_SPRING,
    style: {
      rotateX,
      rotateY,
      transformPerspective: 900,
    },
    className: `relative overflow-hidden will-change-transform ${className}`,
  };

  const overlayGraphics = (
    <>
      {/* Cursor-tracking luminous manuscript glow (light + dark) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dark:hidden"
        style={{ background: lightSpotlight }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden dark:block"
        style={{ background: darkSpotlight }}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Illuminated geometric corner filigree strokes drawn on hover */}
      {showFiligree && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 36 36"
            className="pointer-events-none absolute top-2 right-2 h-6 w-6 text-[#1E3A8A]/70 dark:text-[#C8A25B]/85"
            fill="none"
          >
            <motion.path
              d="M34 18V2H18"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: isHovered ? 1 : 0,
                opacity: isHovered ? 1 : 0,
              }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.path
              d="M30 12V6H24"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: isHovered ? 1 : 0,
                opacity: isHovered ? 0.65 : 0,
              }}
              transition={{ duration: 0.24, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 36 36"
            className="pointer-events-none absolute bottom-2 left-2 h-6 w-6 text-[#1E3A8A]/70 dark:text-[#C8A25B]/85"
            fill="none"
          >
            <motion.path
              d="M2 18V34H18"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: isHovered ? 1 : 0,
                opacity: isHovered ? 1 : 0,
              }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            />
            <motion.path
              d="M6 24V30H12"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: isHovered ? 1 : 0,
                opacity: isHovered ? 0.65 : 0,
              }}
              transition={{ duration: 0.24, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            />
          </svg>
        </>
      )}
    </>
  );

  if (as === 'aside') {
    return (
      <motion.aside {...sharedProps}>
        {overlayGraphics}
        {children}
      </motion.aside>
    );
  }

  if (as === 'div') {
    return (
      <motion.div {...sharedProps}>
        {overlayGraphics}
        {children}
      </motion.div>
    );
  }

  return (
    <motion.button type={type} {...sharedProps}>
      {overlayGraphics}
      {children}
    </motion.button>
  );
};

interface ManuscriptImageFrameProps {
  children: React.ReactNode;
  caption?: React.ReactNode;
  className?: string;
}

/**
 * Interactive illuminated manuscript figure with subtle cursor-driven
 * parallax depth, golden illumination sweep, and gentle caption rise on hover.
 */
export const ManuscriptImageFrame: React.FC<ManuscriptImageFrameProps> = ({
  children,
  caption,
  className = '',
}) => {
  const frameRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const imgX = useSpring(px, { stiffness: 180, damping: 24 });
  const imgY = useSpring(py, { stiffness: 180, damping: 24 });

  const lanternSheen = useMotionTemplate`radial-gradient(360px circle at ${spotX}px ${spotY}px, rgba(229, 201, 139, 0.22), transparent 68%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    spotX.set(relX);
    spotY.set(relY);

    const normX = (relX / rect.width - 0.5) * -14;
    const normY = (relY / rect.height - 0.5) * -12;
    px.set(normX);
    py.set(normY);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    px.set(0);
    py.set(0);
  };

  return (
    <figure
      ref={frameRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      className={`group relative overflow-hidden ${className}`}
    >
      <motion.div
        className="h-full w-full will-change-transform"
        style={{ x: imgX, y: imgY }}
        animate={{ scale: hovered ? 1.055 : 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>

      {/* Golden manuscript illumination glow tracking pointer */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: lanternSheen }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Ornamental gold frame hairline emerging on hover */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-lg border border-[#E5C98B]/55"
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.985 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      />

      {caption && (
        <motion.div
          animate={{ y: hovered ? -3 : 0 }}
          transition={SOFT_SPRING}
          className="pointer-events-none"
        >
          {caption}
        </motion.div>
      )}
    </figure>
  );
};
