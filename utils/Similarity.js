const cosinesimilarity=(vecA,vecB)=>{
    let dotProduct=0.0;
    let normA=0.0;
    let normB=0.0;

    for(let i=0;i<vecA.length;i++){
        dotProduct=dotProduct+vecA[i]*vecB[i];
        normA=normA+vecA[i]*vecA[i];
        normB=normB+vecB[i]*vecB[i];
    }

    normA=Math.sqrt(normA);
    normB=Math.sqrt(normB);

    return dotProduct/(normA*normB);

};

module.exports=cosinesimilarity;