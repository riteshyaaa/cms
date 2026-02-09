export default function DateFormat(date) {
   
    if(date instanceof Date){
    return  new Date(date).toLocaleDateString("en-In", {day: "numeric", month: "short", year: "numeric"})

    }else{
        return "Invalid Date"
    }
    
}