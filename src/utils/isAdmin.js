const listedAdminEmails = [
    "ritesh@ga=mail.com",
    "admin@gmail.com",
    "geekadmin@gmail.com"
]



export default function isAdmin(session) {

    if(!session){
        return false; 
    }
    const emailMatches = listedAdminEmails.map(email => email.toLocaleLowerCase().trim().includes(session.user.email.toLocaleLowerCase().trim()));
    if(session.user.role=="admin" || (session.user?.email && emailMatches)){
        return true;
    }
    return false;

}