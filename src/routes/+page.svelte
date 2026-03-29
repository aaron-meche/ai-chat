<!-- created by Aaron Meche -->
<script>
    
</script>

<!--  -->

<div class="page">
    <div class="search-module">
        <div style="text-align: center; margin-bottom: 0.8rem;">What do you want to do today?</div>
        <input type="text" placeholder="Type your prompt here...">
    </div>
</div>

<!--  -->

<style lang="rue">
    .page{
        height: 100%;
        display: grid;
        align-items: center;
        justify-content: center;
    }

    .search-module{
        input{
            width: 24rem;
            padding: 0.8rem 1.6rem;
            border-radius: 0.8rem;
            background: var(--lb0);

            :hover{
                outline: solid 1pt var(--lb3);
            }

            :focus{
                outline: solid 1pt var(--lb3);
            }
        }
    }

</style>