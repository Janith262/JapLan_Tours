import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import MemoriesSection from "@/components/MemoriesSection";
import ReviewHighlights from "@/components/ReviewHighlights";
import HistorySection from "@/components/HistorySection";
import ScheduledTours from "@/components/ScheduledTours";
import CustomTourBuilder from "@/components/CustomTourBuilder";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import OrganizerSection from "@/components/OrganizerSection";
import Footer from "@/components/Footer";
import FloatingLine from "@/components/FloatingLine";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <MemoriesSection />
      <ReviewHighlights />
      <OrganizerSection />
      <HistorySection />
      <ScheduledTours />
      <CustomTourBuilder />
      <Testimonials />
      <FAQ />
      <Footer />
      <FloatingLine />
    </div>
  );
};

export default Index;
