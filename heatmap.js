d3.csv("official.csv", d => {
    const state = d.State.trim();
    const quarter = Number(d.Quarter);
    const name = d["Product Name"].trim().toLowerCase();
    const count = Number(d["Number of Prescriptions"]);

    if (state === "XX" || state === "PR" || !state ||
        d["Utilization Type"] !== "MCOU" ||
        Number(d.Year) !== 2024 ||
        ![1, 2, 3, 4].includes(quarter) ||
        !["alprazolam", "lorazepam"].includes(name) ||
        !d["Number of Prescriptions"].trim() ||
        !Number.isFinite(count)) {
        return null;
    }

    return {
        state: state,
        quarter: quarter,
        medication: name[0].toUpperCase() + name.slice(1),
        count: count
    };

}).then(data => {

    function drawChart() {
        const medication = d3.select("#medication").property("value");
        const quarter = d3.select("#quarter").property("value");

        const filtered = data.filter(d =>
            d.medication === medication &&
            (quarter === "All" || d.quarter === Number(quarter))
        );

        const totals = d3.rollups(
            filtered,
            v => d3.sum(v, d => d.count),
            d => d.state
        ).map(d => ({
            state: d[0],
            count: d[1]
        }));

        totals.sort((a, b) => b.count - a.count);

        const top5 = totals.slice(0, 5);
        const bottom5 = totals.slice(-5).reverse();

        const color = medication === "Alprazolam"
            ? "#376A80"
            : "#A15D83";

        d3.select("#heatmap").selectAll("*").remove();

        function drawBars(values, title) {
            const width = 650;
            const height = 220;

            const svg = d3.select("#heatmap")
                .append("svg")
                .attr("width", width)
                .attr("height", height);

            svg.append("text")
                .attr("x", 60)
                .attr("y", 20)
                .attr("font-weight", "bold")
                .text(title);

            const x = d3.scaleLinear()
                .domain([0, d3.max(values, d => d.count) || 1])
                .range([60, width - 90]);

            const y = d3.scaleBand()
                .domain(values.map(d => d.state))
                .range([35, height - 40])
                .padding(0.25);

            svg.append("g")
                .attr("transform", "translate(60,0)")
                .call(d3.axisLeft(y));

            svg.append("g")
                .attr("transform", `translate(0,${height - 40})`)
                .call(d3.axisBottom(x).ticks(5));

            svg.selectAll("rect")
                .data(values)
                .join("rect")
                .attr("x", 60)
                .attr("y", d => y(d.state))
                .attr("width", d => x(d.count) - 60)
                .attr("height", y.bandwidth())
                .attr("fill", color)
                .append("title")
                .text(d => `${d.state}: ${d3.format(",")(d.count)} prescriptions`);

            svg.selectAll(".value")
                .data(values)
                .join("text")
                .attr("class", "value")
                .attr("x", d => x(d.count) + 5)
                .attr("y", d => y(d.state) + y.bandwidth() / 2)
                .attr("dy", "0.35em")
                .attr("font-size", 12)
                .text(d => d3.format(",")(d.count));

            svg.append("text")
                .attr("x", width / 2)
                .attr("y", height - 5)
                .attr("text-anchor", "middle")
                .attr("font-size", 12)
                .text("Number of Prescriptions");
        }

        drawBars(top5, "Top 5 States by Prescription Volume");
        drawBars(bottom5, "Bottom 5 States by Prescription Volume");
    }

    d3.select("#medication").on("change", drawChart);
    d3.select("#quarter").on("change", drawChart);

    drawChart();

}).catch(error => {
    console.error(error);
    d3.select("#heatmap").text("Data could not be loaded.");
});
