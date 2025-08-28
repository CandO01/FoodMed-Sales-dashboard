import supabase from "./supabase-client";
import React, { useEffect, useState } from "react";
import { Chart } from "react-charts";


function Dashboard() {
 
  const [metrics, setMetrics] = useState([])

  useEffect(()=>{
   const fetchMetrics =async () => {
     try {
      const { data, error } = await supabase
      .from('report_summary')
      .select(
        `
        name,
        total
        `
      )

      if(error) throw new Error('Unable to retrive data')

      console.log(data)
      setMetrics(data)
      
     } catch (error) {
      console.error('Failed to fetch data', error )
     }
   }

   fetchMetrics();

   const channel = supabase
         .channel('deal_changes')
         .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'foodmed_report'
          }, 
          (payload) =>{
            console.log(payload.new)
          })
          .subscribe();

          // clean up subscription
          return ()=>{
            supabase.removeChannel(channel);
          }
  }, [])


  const chartData = [
    {
      data: metrics.map(m=>({
        primary: m.name,
        secondary: m.total
      }))
    }
  ]

  function y_max(){
    if(metrics.length > 0){
    const maxSum = Math.max(...metrics.map(m=> m.total));
    return maxSum + 2000;
    }
    return 5000;
  }

  const primaryAxis = {
    getValue: (d)=> d.primary,
    scaleType: 'band',
    padding: 0.2,
    position: 'bottom'
  }

  const secondaryAxes =[
    {
      getValue: (d)=> d.secondary,
      scaleType: 'linear',
      min: 0,
      max: y_max(),
      padding: {
        top: 20, 
        bottom: 40
      } 
    }
  ]


  
  return (
    <div className="dashboard-wrapper">
      <div className="chart-container">
        <h2>Total Sales This Quarter ($)</h2>
         <div style={{flex: 1}}>
          <Chart
           options={{
            data: chartData,
            primaryAxis: primaryAxis,
            secondaryAxes: secondaryAxes,
            type: 'bar',
            defaultColors: ['#58d675'],
            tooltip: {
              show: false
            }
           }} 
          
          />

         </div>
      </div>
    </div>
  );
}

export default Dashboard;