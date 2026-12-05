import React, { useState, useRef, useEffect } from "react";
import Home from "./Home";
import Work from "./Work";
import Testimonial from "./Testimonial";
import AboutMe from "./AboutMe";
import Contact from "./Contact";
import NavigationBar from "../components/NavigationBar";
import { useDispatch, useSelector } from "react-redux";
import { fetchbackground } from "../services/backgroundService";
import { addLoader, removeLoader } from "../store/loaderSlice";
import Loader from "../components/Loader";
import LogoLoader from "../components/LogoLoader";

const AppLayout = () => {
  const [currentSection, setCurrentSection] = useState(0);
  const containerRef = useRef();
  const dispatch = useDispatch();
  const [mobileBg, setMobileBg] = useState(null);
  const [bg, setBg] = useState(null);
  const { loading } = useSelector((state) => state.loader);

  // Fetch background data
  async function handlefetchBackground() {
    const response = await dispatch(fetchbackground());
    const mobile = response.filter((item) => item.isMobile);
    setMobileBg(mobile[0]);
    const desktop = response.filter((item) => !item.isMobile);
    setBg(desktop[0]);
  }

  // Async function to simulate API call
  const fakeApiCall = () => {
    console.log("SESSION STORAGE - ", sessionStorage.getItem("loaded"));
    
    return new Promise((resolve) => {
      setTimeout(() => {
        sessionStorage.setItem("loaded", true);
        resolve(); // Simulate API response after 4 seconds
      }, 4000);
    });
  };

  // useEffect to load data and simulate the API call
  useEffect(() => {
    const loadData = async () => {
      dispatch(addLoader());
      await handlefetchBackground();
      if(!sessionStorage.getItem("loaded")){
        await fakeApiCall(); // Wait for the fake API call to complete
      }
      
      dispatch(removeLoader());
    };

    loadData();

    const handleScrollEvent = () => {
      const { scrollTop, clientHeight } = containerRef.current;
      const newIndex = Math.round(scrollTop / clientHeight);
      setCurrentSection(newIndex);
    };

    const container = containerRef.current;
    container.addEventListener("scroll", handleScrollEvent, { passive: true });
    console.log("USE EFFECT CALLED");

    return () => {
      console.log("RETURN OF USEEFFECT CALLED");
      container.removeEventListener("scroll", handleScrollEvent);
    };
  }, [dispatch]);

  return (
    <div className="flex flex-row w-screen h-screen h-dvh bg-backdrop text-gray-300 font-Montserrat overflow-hidden">
      {mobileBg &&
        (mobileBg.bgType === "Video" ? (
          <video
            src={mobileBg?.url}
            className="absolute block sm:hidden w-screen h-screen object-cover top-0 left-0"
            autoPlay
            loop
            muted
            playsInline
          ></video>
        ) : (
          <img
            src={mobileBg?.url}
            className="absolute w-screen h-screen object-cover top-0 left-0 -z-10"
          />
        ))}

      {bg &&
        (bg.bgType === "Video" ? (
          <video
            src={bg?.url}
            poster=""
            className="absolute hidden sm:block w-screen h-screen object-cover top-0 left-0"
            autoPlay
            loop
            muted
            playsInline
          ></video>
        ) : (
          <img
            src={bg?.url}
            className="absolute w-screen h-screen object-cover top-0 left-0 -z-10"
          />
        ))}

      {/* Navigation Menu */}
      <div className="w-1/6 h-screen hidden lg:flex justify-center items-center">
        <NavigationBar section={currentSection} />
      </div>

      {/* Pages */}
      <div
        ref={containerRef}
        className="h-full w-full overflow-y-scroll overscroll-y-contain snap-y snap-mandatory"
      >
        <div className="snap-start snap-always">
          <Home />
        </div>
        <div className="snap-start snap-always">
          <Work />
        </div>
        <div className="snap-start snap-always">
          <AboutMe />
        </div>
        <div className="snap-start snap-always">
          <Testimonial />
        </div>
        <div className="snap-start snap-always">
          <Contact />
        </div>
      </div>
      {
        loading && <LogoLoader />
      }
    </div>
  );
};

export default AppLayout;
