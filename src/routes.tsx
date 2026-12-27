import CinematicHome from "./cinematic/CinematicHome";
import { Routes, Route } from "react-router"
import Robinn from "./projects/Robinn/Robinn";
import MapOfPi from "./projects/MapOfPi/MapOfPi";
import Whispr from "./projects/Whispr/Whispr";
import Home from "./pages/Home";
import Bosant from "./projects/Bosant/Bosant";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/cinematic" element={<CinematicHome />} />
      <Route path="/" element={<CinematicHome />} />
      <Route path="/portfolio" element={<Home />} />
      <Route path="/projects/map-Of-Pi" element={<MapOfPi />} />
      <Route path="/projects/robinn" element={<Robinn />} />;
      <Route path="/projects/Whispr" element={<Whispr />} />
      <Route path="/projects/Bosant" element={<Bosant />} />
    </Routes>
  )
}