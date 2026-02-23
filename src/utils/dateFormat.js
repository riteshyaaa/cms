export default function dateFormat(date) {
    let parsedDate = new Date(date);
   
    if(parsedDate instanceof Date && !isNaN(parsedDate)){
    return  new Date(parsedDate).toLocaleDateString("en-In", {day: "numeric", month: "short", year: "numeric"})

    }else{
        return "Invalid Date"
    }
    
}