import { Card, CardContent } from './ui/card';
import { Star, Quote } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { motion } from 'motion/react';

const testimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    text: "The engagement ring I purchased exceeded all my expectations. The craftsmanship is absolutely stunning and the customer service was exceptional.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1494790108755-2616b612b932?w=80&h=80&fit=crop&face"
  },
  {
    id: 2,
    name: "Michael Chen",
    text: "Beautiful jewelry with incredible attention to detail. The packaging was elegant and the delivery was prompt. Highly recommended!",
    rating: 5,
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&face"
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    text: "I've purchased multiple pieces from this collection and each one is a masterpiece. The quality is unmatched and the designs are timeless.",
    rating: 5,
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=80&h=80&fit=crop&face"
  }
];

export function Testimonials() {
  return (
    <section className="py-20 bg-gradient-to-b from-white to-pink-50 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 right-20 w-40 h-40 bg-pink-300 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-32 h-32 bg-purple-300 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block mb-4">
            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-pink-200 to-purple-200 text-purple-800 backdrop-blur-sm">
              💕 Customer Love
            </span>
          </div>
          <h2 className="text-5xl text-transparent bg-clip-text bg-gradient-to-r from-pink-600 via-purple-500 to-pink-600 mb-4">
            What Our Customers Say
          </h2>
          <p className="text-lg text-gray-600">Trusted by thousands of jewelry lovers worldwide</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -10 }}
            >
              <Card className="border-2 border-pink-100 shadow-lg hover:shadow-2xl transition-all duration-300 rounded-3xl overflow-hidden bg-white/80 backdrop-blur-sm relative">
                <CardContent className="p-8">
                  {/* Quote icon */}
                  <div className="absolute top-4 right-4 text-pink-200">
                    <Quote className="w-12 h-12" />
                  </div>

                  <div className="flex items-center mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 + i * 0.1, duration: 0.3 }}
                      >
                        <Star className="h-5 w-5 fill-pink-400 text-pink-400" />
                      </motion.div>
                    ))}
                  </div>
                  
                  <p className="text-gray-700 mb-6 leading-relaxed relative z-10 italic">
                    "{testimonial.text}"
                  </p>
                  
                  <div className="flex items-center">
                    <div className="relative">
                      <ImageWithFallback
                        src={testimonial.image}
                        alt={testimonial.name}
                        className="w-14 h-14 rounded-full object-cover mr-4 border-2 border-pink-200"
                      />
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full border-2 border-white"></div>
                    </div>
                    <div>
                      <div className="text-gray-900">{testimonial.name}</div>
                      <div className="text-sm text-gray-500">Verified Customer ✓</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
