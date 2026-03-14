import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination, EffectFade } from "swiper/modules";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";

// @ts-ignore
import "swiper/css";
// @ts-ignore
import "swiper/css/effect-fade";
// @ts-ignore
import "swiper/css/navigation";
// @ts-ignore
import "swiper/css/pagination";

interface Slide {
  id: string;
  title: string;
  subtitle: string | null;
  button_text: string | null;
  button_link: string | null;
  secondary_button_text: string | null;
  secondary_button_link: string | null;
  background_image: string | null;
  order_no: number;
}

const HomepageHeroSlider = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const { data: slides = [] } = useQuery({
    queryKey: ["homepage-sliders"],
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("homepage_sliders")
        .select("*")
        .eq("status", "active")
        .order("order_no", { ascending: true });
      return (data || []) as Slide[];
    },
  });

  if (slides.length === 0) return null;

  return (
    <section className="relative w-full h-[85vh] min-h-[400px] max-h-[600px]">
      <Swiper
        modules={[Autoplay, Navigation, Pagination, EffectFade]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        navigation={{
          prevEl: ".hero-prev",
          nextEl: ".hero-next",
        }}
        pagination={{
          el: ".hero-pagination",
          clickable: true,
          bulletClass: "hero-bullet",
          bulletActiveClass: "hero-bullet-active",
        }}
        loop={slides.length > 1}
        speed={800}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="w-full h-full"
      >
        {slides.map((slide, i) => (
          <SwiperSlide key={slide.id}>
            {({ isActive }) => (
              <div className="relative w-full h-full">
                {/* Background image */}
                <div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform ease-out"
                  style={{
                    transitionDuration: "8000ms",
                    backgroundImage: `url(${slide.background_image})`,
                    transform: isActive ? "scale(1.08)" : "scale(1)",
                  }}
                />
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/30" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                {/* Content */}
                <div className="relative z-10 h-full flex items-center">
                  <div className="container-wide mx-auto px-4 md:px-8">
                    <div className="max-w-2xl">
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, y: 40 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.7, delay: 0.2 }}
                        >
                          <motion.h1
                            className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.1] mb-5"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.3 }}
                          >
                            {slide.title}
                          </motion.h1>
                          {slide.subtitle && (
                            <motion.p
                              className="text-lg md:text-xl text-white/80 mb-8 max-w-xl leading-relaxed"
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.6, delay: 0.5 }}
                            >
                              {slide.subtitle}
                            </motion.p>
                          )}
                          <motion.div
                            className="flex flex-wrap gap-4"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.7 }}
                          >
                            {slide.button_text && (
                              <Button variant="hero" size="xl" asChild>
                                <Link to={slide.button_link || "/services"}>
                                  {slide.button_text} <ArrowRight size={20} />
                                </Link>
                              </Button>
                            )}
                            {slide.secondary_button_text && (
                              <Button variant="heroOutline" size="xl" asChild>
                                <Link to={slide.secondary_button_link || "/contact"}>
                                  {slide.secondary_button_text}
                                </Link>
                              </Button>
                            )}
                          </motion.div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom navigation arrows */}
      {slides.length > 1 && (
        <>
          <button className="hero-prev absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300 group">
            <ChevronLeft size={22} className="group-hover:-translate-x-0.5 transition-transform" />
          </button>
          <button className="hero-next absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all duration-300 group">
            <ChevronRight size={22} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </>
      )}

      {/* Custom pagination */}
      <div className="hero-pagination absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2" />

      {/* Slide counter */}
      {slides.length > 1 && (
        <div className="absolute bottom-8 right-4 md:right-8 z-20 text-white/60 text-sm font-medium font-display">
          <span className="text-white text-lg">{String(activeIndex + 1).padStart(2, "0")}</span>
          <span className="mx-1">/</span>
          <span>{String(slides.length).padStart(2, "0")}</span>
        </div>
      )}
    </section>
  );
};

export default HomepageHeroSlider;
