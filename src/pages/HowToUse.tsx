import React from "react";
import Header from "../components/Header";
import Wrapper from "../components/Wrapper";

const HowToUse = () => {
  return (
    <>
      <Header />
      <Wrapper>
        <div style={{ height: 'calc(100vh - 64px)' }}>
          <iframe
            src="https://docs.google.com/document/d/e/2PACX-1vRrZnkWFPSKmveymkZSjbGGtZELaj3KrGmr3Wiu5Vnkmhq5LFNQEFKohWKE_rLiboo_5LyYlPuRIkgq/pub?embedded=true"
            width="100%"
            height="100%"
            style={{ border: "none" }}
            title="How to Use"
          />
        </div>
      </Wrapper>
    </>
  );
};

export default HowToUse;