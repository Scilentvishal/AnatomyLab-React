import { cardiovascular } from '../modules/cardiovascular/content'
export const modules=[cardiovascular] as const
export const curriculum = [
{id:'joints',unit:'II',title:'Joints',topics:['Classification of joints','Joint movements and articulation'],ready:false},
{id:'blood',unit:'III',title:'Blood & body fluids',topics:['Blood composition','Hemopoiesis and hemoglobin','Coagulation and blood groups','Transfusion and blood disorders'],ready:false},
{id:'lymph',unit:'III',title:'Lymphatic system',topics:['Lymphatic organs','Lymph vessels and circulation'],ready:false},
{id:'nervous',unit:'IV',title:'Peripheral nervous system',topics:['Autonomic nervous system','Spinal and cranial nerves'],ready:false},
{id:'senses',unit:'IV',title:'Special senses',topics:['Eye','Ear','Nose','Tongue'],ready:false},
{id:'cardiovascular',unit:'V',title:'Cardiovascular system',topics:cardiovascular.topics,ready:true}
] as const
