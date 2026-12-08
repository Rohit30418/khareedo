export interface userType{
name:string,
email:string,
phone:string,
address:string,
gender:string,
country:string,
city:string,
password:string,
confirmPassword:string,
consent:boolean
}


export type errorType=Partial<Record <keyof userType, string>>
export type RegisterPayload = Omit<
  userType,
  "confirmPassword"
>;