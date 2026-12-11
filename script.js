
// EcoTrack - Carbon Footprint Calculator

function calculateFootprint() {

    // Get user input
    const transport = Number(
        document.getElementById("transport").value
    );

    const electricity = Number(
        document.getElementById("electricity").value
    );

    const food = Number(
        document.getElementById("food").value
    );

    const waste = Number(
        document.getElementById("waste").value
    );

    // Illustrative emission factors
    const transportEmission = transport * 0.21;
    const electricityEmission = electricity * 0.82;
    const foodEmission = food * 2.0;
    const wasteEmission = waste * 0.5;

    // Calculate total emissions
    const total =
        transportEmission +
        electricityEmission +
        foodEmission +
        wasteEmission;

    // Display results
    document.getElementById("total").innerText =
        total.toFixed(2) + " kg CO₂e";

    document.getElementById("transportResult").innerText =
        transportEmission.toFixed(2) + " kg";

    document.getElementById("electricityResult").innerText =
        electricityEmission.toFixed(2) + " kg";

    document.getElementById("foodResult").innerText =
        foodEmission.toFixed(2) + " kg";

    document.getElementById("wasteResult").innerText =
        wasteEmission.toFixed(2) + " kg";
}
