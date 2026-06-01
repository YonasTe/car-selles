import React from "react";
import AboutCompany from "../components/AboutCompany";
import CompanyGrowth from "../components/CompanyGrowth";
import CustomerServiceSection from "../components/CustomerServiceSection";
import TrustedReviews from "../components/TrustedReviews";
import ExploreSection from "../components/ExploreSection";
import CallToAction from "../components/CallToAction";

export default function About() {
  return (
    <div className="bg-gray-50/50 min-h-screen pt-28 pb-12">
      <AboutCompany />
      <CompanyGrowth />
      <CustomerServiceSection />
      <TrustedReviews />
      <ExploreSection />
      <CallToAction />
    </div>
  );
}
