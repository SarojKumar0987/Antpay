import React from 'react';
import Slider from 'react-slick';

const videos = [
  'https://www.youtube.com/embed/dGCzFPWV-68',
  'https://www.youtube.com/embed/XPD0ia889zQ',
  'https://www.youtube.com/embed/Q4i0pUAqg1o',
];

const AntworksVideos: React.FC = () => {
  const settings = {
    dots: false,
    infinite: true,
    speed: 600,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1024,
        settings: { slidesToShow: 2 },
      },
      {
        breakpoint: 640,
        settings: { slidesToShow: 1 },
      },
    ],
  };

  return (
    <section
      className="py-16 bg-cover bg-center bg-[#F0F5F9]"
      style={{
        backgroundImage: `url('https://www.antworksmoney.com/assets/img/home-new/anthome-testimonial-bg.png')`,
      }}
    >
      <div className="text-center mb-8">
        <h4 className="text-red-600 text-sm font-semibold uppercase">
          Explore AntworksMoney TV
        </h4>
        <h2 className="text-3xl font-bold text-blue-800">Videos</h2>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        <Slider {...settings}>
          {videos.map((url, idx) => (
            <div key={idx} className="px-3">
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <iframe
                  width="100%"
                  height="250"
                  src={url}
                  title={`YouTube Video ${idx + 1}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full"
                ></iframe>
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
};

export default AntworksVideos;
