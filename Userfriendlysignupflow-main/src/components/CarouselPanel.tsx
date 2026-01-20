import { useEffect, useRef } from 'react';
import Slider from 'react-slick';
import 'react-slick/slick/slick.css';
import 'react-slick/slick/slick-theme.css';

const slides = [
  {
    image: 'https://images.unsplash.com/photo-1739298061707-cefee19941b7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWFtJTIwY29sbGFib3JhdGlvbiUyMHdvcmtzcGFjZXxlbnwxfHx8fDE3Njg4NjEzMDd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    title: 'Collaborate Seamlessly',
    description: 'Work together with your team in real-time from anywhere in the world'
  },
  {
    image: 'https://images.unsplash.com/photo-1653463174218-d18958c2dcfa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMG9mZmljZSUyMHBlb3BsZXxlbnwxfHx8fDE3Njg3ODM4ODF8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    title: 'Unleash Creativity',
    description: 'Bring your ideas to life with powerful tools designed for innovation'
  },
  {
    image: 'https://images.unsplash.com/photo-1718220216044-006f43e3a9b1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9kdWN0aXZlJTIwbW9kZXJuJTIwd29ya3NwYWNlfGVufDF8fHx8MTc2ODg4ODEwNXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    title: 'Boost Productivity',
    description: 'Streamline your workflow and achieve more with less effort'
  },
  {
    image: 'https://images.unsplash.com/photo-1758691737538-220c1902b1ca?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdWNjZXNzJTIwY2VsZWJyYXRpb24lMjB0ZWFtfGVufDF8fHx8MTc2ODg4MzA0NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
    title: 'Celebrate Success',
    description: 'Join thousands of teams achieving their goals every day'
  }
];

export function CarouselPanel() {
  const sliderRef = useRef<Slider>(null);

  const settings = {
    dots: true,
    infinite: true,
    speed: 800,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 4000,
    fade: true,
    pauseOnHover: false,
    arrows: false,
    appendDots: (dots: React.ReactNode) => (
      <div className="absolute bottom-12 left-0 right-0">
        <ul className="flex justify-center gap-2"> {dots} </ul>
      </div>
    ),
    customPaging: () => (
      <div className="w-8 h-1 bg-white/30 hover:bg-white/50 transition-all cursor-pointer rounded-full" />
    )
  };

  return (
    <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-blue-600 to-purple-700 overflow-hidden">
      <Slider ref={sliderRef} {...settings} className="w-full h-full">
        {slides.map((slide, index) => (
          <div key={index} className="relative h-screen">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10" />
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 z-20 flex flex-col justify-end p-16 text-white">
              <h2 className="text-5xl mb-4 max-w-xl">
                {slide.title}
              </h2>
              <p className="text-xl text-white/90 max-w-lg">
                {slide.description}
              </p>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
}
