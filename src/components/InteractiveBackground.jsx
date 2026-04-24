import React, { useState, useEffect, useRef } from 'react';
import './InteractiveBackground.css';

export default function InteractiveBackground() {
  const [mousePos, setMousePos] = useState({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const [beePos, setBeePos] = useState({ x: 100, y: 100 });
  const beeRef = useRef(null);

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    
    // Set initial random bee position safely
    setBeePos({
      x: Math.random() * (window.innerWidth - 200) + 100,
      y: Math.random() * (window.innerHeight - 200) + 100
    });

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Bee avoidance logic
  useEffect(() => {
    if (!beeRef.current) return;
    
    // Get bee center
    const beeX = beePos.x;
    const beeY = beePos.y;

    // Calculate distance between mouse and bee
    const dx = mousePos.x - beeX;
    const dy = mousePos.y - beeY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // If mouse gets too close (e.g. less than 180px), bee flies away!
    if (distance < 180) {
      // Calculate angle away from mouse
      const angle = Math.atan2(dy, dx);
      // Move 300px away in the exact opposite direction
      let newX = beePos.x - Math.cos(angle) * 300;
      let newY = beePos.y - Math.sin(angle) * 300;
      
      // Keep bee inside window bounds so it doesn't fly off screen forever
      newX = Math.max(50, Math.min(window.innerWidth - 80, newX));
      newY = Math.max(50, Math.min(window.innerHeight - 80, newY));

      setBeePos({ x: newX, y: newY });
    }
  }, [mousePos, beePos]);

  // The bee emoji 🐝 naturally faces left. 
  // If the mouse is to the left of the bee, we want the bee to face right (fly away to the right)
  const faceRight = mousePos.x < beePos.x;

  return (
    <>
      <div 
        className="dynamic-lighting" 
        style={{
          background: `radial-gradient(circle 800px at ${mousePos.x}px ${mousePos.y}px, rgba(253, 224, 71, 0.25), transparent 70%)`
        }}
      />
      <div 
        ref={beeRef}
        className="bee"
        style={{
          transform: `translate(${beePos.x}px, ${beePos.y}px) scaleX(${faceRight ? -1 : 1})`
        }}
      >
        🐝
      </div>
    </>
  );
}
