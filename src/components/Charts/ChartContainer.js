import React, { useState, useEffect } from "react";
import { Line, Bar, Pie, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const ChartContainer = ({ data, chartType = "line", title, config = {} }) => {
  const [chartData, setChartData] = useState(null);
  const [options, setOptions] = useState({});

  useEffect(() => {
    if (!data || !data.labels || !data.datasets) {
      console.log("No data provided");
      return;
    }

    let processedData = {
      labels: data.labels,
      datasets: data.datasets.map((dataset, index) => {
        let colors = [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
          "#FF9F40",
          "#FF6384",
          "#C9CBCF",
        ];

        return {
          ...dataset,
          backgroundColor:
            dataset.backgroundColor ||
            (chartType === "pie" || chartType === "doughnut"
              ? colors.slice(0, data.labels.length)
              : colors[index % colors.length]),
          borderColor: dataset.borderColor || colors[index % colors.length],
          borderWidth: dataset.borderWidth || 1,
        };
      }),
    };

    setChartData(processedData);

    let defaultOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "top",
        },
        title: {
          display: !!title,
          text: title,
        },
      },
    };

    if (chartType === "line" || chartType === "bar") {
      defaultOptions.scales = {
        y: {
          beginAtZero: true,
        },
      };
    }

    let mergedOptions = { ...defaultOptions, ...config };
    setOptions(mergedOptions);
  }, [data, chartType, title, config]);

  if (!chartData) {
    return <div>Loading chart...</div>;
  }

  let ChartComponent;
  if (chartType === "line") {
    ChartComponent = Line;
  } else if (chartType === "bar") {
    ChartComponent = Bar;
  } else if (chartType === "pie") {
    ChartComponent = Pie;
  } else if (chartType === "doughnut") {
    ChartComponent = Doughnut;
  } else {
    ChartComponent = Line;
  }

  return (
    <div style={{ width: "100%", height: "400px" }}>
      <ChartComponent data={chartData} options={options} />
    </div>
  );
};

export default ChartContainer;
