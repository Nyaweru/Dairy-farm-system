
import MilkCowCard from "../components/milk/MilkCowCards";
import MilkSummary from "../components/milk/MilkSummary";
import MilkChart from "../components/milk/MilkChart";

 

const Milk = () => {

 

  return (
    <div style={{ padding: "1rem" }}>

      {/* Two-column layout */}
      <div
        style={{
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1.5rem",
    marginBottom: "2rem",
    maxWidth: "1000px", // or any suitable value
    margin: "0 auto",   // centers the grid
        }}
      

>

      
        {/* Left column - cow cards */}
        <div>
          <MilkCowCard />
        </div>

        {/* Right column - summary */}
        <div>
          <MilkSummary />
        </div>
      </div>

      {/* Bottom row - chart */}
      <div>
        <MilkChart />
      </div>
    </div>
  );
};

export default Milk;



