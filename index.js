import {FunctionResponse, GoogleGenAI} from '@google/genai'
import dotenv from 'dotenv'
import { response, text } from 'express'

dotenv.config()

const key = process.env.API_KEY
console.log(key)

const ai = new GoogleGenAI({
    apiKey:key
})

const Flight_DATABASE= {
    
    'AA101': { status: 'On Time', available_seats: 50 },
    'UA202': { status: 'Delayed', available_seats: 10 },
    'DL303': { status: 'On Time', available_seats: 120 },


}
const  AvailabelFlight = (flightNumber) => {

    console.log(flightNumber)
    const data = Flight_DATABASE[flightNumber]
    if(!data){
        console.log("Flight Not Found")
        return
    }
    return data
    

}
const config =  {
            tools:[{
                functionDeclarations:[{
                    name:"GetFlightStatus",
                    description:"Return the Status of the Flight",
                    parameters:{
                        type:'object',
                        properties:{
                            FlightNumber: {
                                type:'string',
                                description:'The Flight Number (eg AA101, UA202)'
                            }
                        },
                        required:['FlightNumber']
                    }
                }]
            }]
        }


async function  FlightAttendent(prompt) {
const contents = [{role:'user',parts:[{text:prompt}]}]
    
    const model = await ai.models.generateContent({
        model:'gemini-2.0-flash',
        contents:contents,
        config: config
    })
    // console.log(model.functionCalls)
    const GetFlightCode = model.functionCalls

    if(!GetFlightCode || GetFlightCode.length === 0 ){
        console.log(model.text)
        return
    }
    const GetFlightStatus = GetFlightCode[0]
    // console.log(GetFlightStatus)
    let data
    if(GetFlightStatus.name === 'GetFlightStatus'){
        data = AvailabelFlight(GetFlightStatus.args.FlightNumber)
    }
    const detail = {
        name: GetFlightStatus.name,
        response:data

    }
    console.log(detail)
    contents.push(model.candidates[0].content)
    contents.push({role:'user',parts:[{functionResponse:detail}]})

    const res = await ai.models.generateContent({
        model:'gemini-2.0-flash',
        contents:contents,
        config:config
    })
    console.log(res.text)
    
}

FlightAttendent("What is the status of flight Absc152")