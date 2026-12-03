import React from 'react';
import { createRoot } from 'react-dom/client';
import Lanyard from './Lanyard';
import './reference.css';

createRoot(document.getElementById('preview')!).render(
  <Lanyard
    frontImage={new URL('../../assets/images/cha-uniform-id.png', import.meta.url).href}
    cardColor="#0e0e11" orientation="portrait" finish="glossy" cornerRadius={0.3}
    size={0.62} anchor="center" strapLength={0.5} strapColor="#111111" strapWidth={0.65}
    metal="silver" gravity={1} damping={0.5} elasticity={0.5} breeze={0.5} interactive intro
  />
);
